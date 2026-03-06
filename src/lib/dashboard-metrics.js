import 'server-only'

import connectDB from '@/lib/mongodb'
import Conversation from '@/models/Conversation'
import Message from '@/models/Message'
import FollowUp from '@/models/FollowUp'
import StudentUser from '@/models/StudentUser'

// ---------------------------------------------------------------------------
// Date boundary helpers — computed once per invocation
// ---------------------------------------------------------------------------

function buildDateBoundaries() {
  const now = new Date()

  // ISO week starts on Monday (day 1); JS getDay() returns 0=Sun … 6=Sat
  const jsDay = now.getDay() // 0 = Sunday
  const daysSinceMonday = (jsDay + 6) % 7 // 0 = Monday … 6 = Sunday
  const startOfThisWeek = new Date(now)
  startOfThisWeek.setHours(0, 0, 0, 0)
  startOfThisWeek.setDate(now.getDate() - daysSinceMonday)

  const startOfLastWeek = new Date(startOfThisWeek)
  startOfLastWeek.setDate(startOfThisWeek.getDate() - 7)

  const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1)

  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)

  return { now, startOfThisWeek, startOfLastWeek, startOfThisMonth, startOfLastMonth }
}

// ---------------------------------------------------------------------------
// Section B helper — requires two sequential awaits so it lives outside
// the main Promise.all but is still called inside it via a wrapper async fn
// ---------------------------------------------------------------------------

async function getNoManagerReplyCount() {
  const withReply = await Message.distinct('conversationId', { senderType: 'manager' })
  return Conversation.countDocuments({
    status: { $in: ['open', 'active'] },
    _id: { $nin: withReply },
  })
}

// ---------------------------------------------------------------------------
// Main export
// ---------------------------------------------------------------------------

export async function fetchAllMetrics() {
  try {
    await connectDB()
  } catch (err) {
    console.error('[dashboard-metrics] DB connection failed:', err)
    return null
  }

  const { now, startOfThisWeek, startOfLastWeek, startOfThisMonth, startOfLastMonth } =
    buildDateBoundaries()

  const twelveWeeksAgo = new Date(Date.now() - 12 * 7 * 24 * 60 * 60 * 1000)

  // -------------------------------------------------------------------------
  // Fire every aggregation / count in parallel
  // -------------------------------------------------------------------------

  const [
    // Section A
    statusCountsRaw,
    satisfactionOverallRaw,
    resolutionDataRaw,
    avgResolutionTimeRaw,
    firstResponseTimeRaw,

    // Section B
    staleOpen,
    noManagerReply,
    resolvedAwaitingRating,

    // Section C
    byCategoryRaw,

    // Section D
    byManagerRaw,

    // Section E
    weeklyVolumeRaw,
    byDayOfWeekRaw,
    thisWeekCount,
    lastWeekCount,
    thisMonthCount,
    lastMonthCount,

    // Section F
    uniqueStudentsRaw,
    recurringStudentsRaw,
    totalStudents,
    newStudentsThisMonth,

    // Section G
    followUpStatsRaw,
    totalFollowUps,
    closedConversations,
  ] = await Promise.all([
    // ------------------------------------------------------------------
    // Section A
    // ------------------------------------------------------------------

    // 1. statusCounts
    Conversation.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]).catch((err) => {
      console.error('[dashboard-metrics] statusCounts failed:', err)
      return []
    }),

    // 2. satisfactionOverall
    Conversation.aggregate([
      {
        $group: {
          _id: null,
          avgStart: { $avg: '$satisfactionStart' },
          total: { $sum: 1 },
          promoters: { $sum: { $cond: [{ $gte: ['$satisfactionStart', 4] }, 1, 0] } },
          detractors: { $sum: { $cond: [{ $lte: ['$satisfactionStart', 2] }, 1, 0] } },
          positiveEnd: { $sum: { $cond: [{ $gte: ['$satisfactionEnd', 4] }, 1, 0] } },
          neutralEnd: { $sum: { $cond: [{ $eq: ['$satisfactionEnd', 3] }, 1, 0] } },
          negativeEnd: { $sum: { $cond: [{ $lte: ['$satisfactionEnd', 2] }, 1, 0] } },
          withSatisfactionEnd: {
            $sum: { $cond: [{ $ne: ['$satisfactionEnd', null] }, 1, 0] },
          },
        },
      },
    ]).catch((err) => {
      console.error('[dashboard-metrics] satisfactionOverall failed:', err)
      return []
    }),

    // 3. resolutionData
    Conversation.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          closed: { $sum: { $cond: [{ $eq: ['$status', 'closed'] }, 1, 0] } },
          resolved: { $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] } },
          improved: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $ne: ['$satisfactionEnd', null] },
                    { $gt: ['$satisfactionEnd', '$satisfactionStart'] },
                  ],
                },
                1,
                0,
              ],
            },
          },
          worsened: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $ne: ['$satisfactionEnd', null] },
                    { $lt: ['$satisfactionEnd', '$satisfactionStart'] },
                  ],
                },
                1,
                0,
              ],
            },
          },
          unchanged: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $ne: ['$satisfactionEnd', null] },
                    { $eq: ['$satisfactionEnd', '$satisfactionStart'] },
                  ],
                },
                1,
                0,
              ],
            },
          },
          withEnd: {
            $sum: { $cond: [{ $ne: ['$satisfactionEnd', null] }, 1, 0] },
          },
        },
      },
    ]).catch((err) => {
      console.error('[dashboard-metrics] resolutionData failed:', err)
      return []
    }),

    // 4. avgResolutionTimeMs
    Conversation.aggregate([
      { $match: { status: 'closed' } },
      { $project: { durationMs: { $subtract: ['$updatedAt', '$createdAt'] } } },
      { $group: { _id: null, avgMs: { $avg: '$durationMs' } } },
    ]).catch((err) => {
      console.error('[dashboard-metrics] avgResolutionTime failed:', err)
      return []
    }),

    // 5. firstResponseTime
    Message.aggregate([
      { $match: { senderType: 'manager' } },
      { $sort: { createdAt: 1 } },
      { $group: { _id: '$conversationId', firstManagerAt: { $first: '$createdAt' } } },
      {
        $lookup: {
          from: 'conversations',
          localField: '_id',
          foreignField: '_id',
          as: 'conv',
        },
      },
      { $unwind: '$conv' },
      { $project: { responseMs: { $subtract: ['$firstManagerAt', '$conv.createdAt'] } } },
      { $group: { _id: null, avgMs: { $avg: '$responseMs' } } },
    ]).catch((err) => {
      console.error('[dashboard-metrics] firstResponseTime failed:', err)
      return []
    }),

    // ------------------------------------------------------------------
    // Section B
    // ------------------------------------------------------------------

    // 6. staleOpen
    Conversation.countDocuments({
      status: 'open',
      createdAt: { $lte: new Date(Date.now() - 48 * 60 * 60 * 1000) },
    }).catch((err) => {
      console.error('[dashboard-metrics] staleOpen failed:', err)
      return 0
    }),

    // 7. noManagerReply
    getNoManagerReplyCount().catch((err) => {
      console.error('[dashboard-metrics] noManagerReply failed:', err)
      return 0
    }),

    // 8. resolvedAwaitingRating
    Conversation.countDocuments({ status: 'resolved', satisfactionEnd: null }).catch((err) => {
      console.error('[dashboard-metrics] resolvedAwaitingRating failed:', err)
      return 0
    }),

    // ------------------------------------------------------------------
    // Section C
    // ------------------------------------------------------------------

    // 9. byCategory
    Conversation.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          avgSatisfaction: { $avg: '$satisfactionStart' },
          avgSatisfactionEnd: { $avg: '$satisfactionEnd' },
          improved: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $ne: ['$satisfactionEnd', null] },
                    { $gt: ['$satisfactionEnd', '$satisfactionStart'] },
                  ],
                },
                1,
                0,
              ],
            },
          },
          worsened: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $ne: ['$satisfactionEnd', null] },
                    { $lt: ['$satisfactionEnd', '$satisfactionStart'] },
                  ],
                },
                1,
                0,
              ],
            },
          },
          withEnd: {
            $sum: { $cond: [{ $ne: ['$satisfactionEnd', null] }, 1, 0] },
          },
        },
      },
      { $sort: { count: -1 } },
    ]).catch((err) => {
      console.error('[dashboard-metrics] byCategory failed:', err)
      return []
    }),

    // ------------------------------------------------------------------
    // Section D
    // ------------------------------------------------------------------

    // 10. byManager
    Conversation.aggregate([
      { $match: { activeManagerId: { $ne: null } } },
      {
        $group: {
          _id: '$activeManagerId',
          name: { $first: '$activeManagerName' },
          total: { $sum: 1 },
          closed: { $sum: { $cond: [{ $eq: ['$status', 'closed'] }, 1, 0] } },
          active: {
            $sum: {
              $cond: [{ $in: ['$status', ['active', 'waiting_student']] }, 1, 0],
            },
          },
          avgSatisfactionEnd: { $avg: '$satisfactionEnd' },
          improved: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $ne: ['$satisfactionEnd', null] },
                    { $gt: ['$satisfactionEnd', '$satisfactionStart'] },
                  ],
                },
                1,
                0,
              ],
            },
          },
          withEnd: {
            $sum: { $cond: [{ $ne: ['$satisfactionEnd', null] }, 1, 0] },
          },
        },
      },
      { $sort: { total: -1 } },
    ]).catch((err) => {
      console.error('[dashboard-metrics] byManager failed:', err)
      return []
    }),

    // ------------------------------------------------------------------
    // Section E
    // ------------------------------------------------------------------

    // 11. weeklyVolume (last 12 weeks)
    Conversation.aggregate([
      { $match: { createdAt: { $gte: twelveWeeksAgo } } },
      {
        $group: {
          _id: {
            year: { $isoWeekYear: '$createdAt' },
            week: { $isoWeek: '$createdAt' },
          },
          count: { $sum: 1 },
          avgSatisfaction: { $avg: '$satisfactionStart' },
        },
      },
      { $sort: { '_id.year': 1, '_id.week': 1 } },
    ]).catch((err) => {
      console.error('[dashboard-metrics] weeklyVolume failed:', err)
      return []
    }),

    // 12. byDayOfWeek
    Conversation.aggregate([
      {
        $group: {
          _id: { $dayOfWeek: '$createdAt' }, // 1=Sunday … 7=Saturday
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]).catch((err) => {
      console.error('[dashboard-metrics] byDayOfWeek failed:', err)
      return []
    }),

    // 13. periodComparison — four countDocuments in parallel
    Conversation.countDocuments({ createdAt: { $gte: startOfThisWeek } }).catch((err) => {
      console.error('[dashboard-metrics] thisWeek count failed:', err)
      return 0
    }),
    Conversation.countDocuments({
      createdAt: { $gte: startOfLastWeek, $lt: startOfThisWeek },
    }).catch((err) => {
      console.error('[dashboard-metrics] lastWeek count failed:', err)
      return 0
    }),
    Conversation.countDocuments({ createdAt: { $gte: startOfThisMonth } }).catch((err) => {
      console.error('[dashboard-metrics] thisMonth count failed:', err)
      return 0
    }),
    Conversation.countDocuments({
      createdAt: { $gte: startOfLastMonth, $lt: startOfThisMonth },
    }).catch((err) => {
      console.error('[dashboard-metrics] lastMonth count failed:', err)
      return 0
    }),

    // ------------------------------------------------------------------
    // Section F
    // ------------------------------------------------------------------

    // 14a. uniqueStudents
    Conversation.aggregate([
      { $group: { _id: '$studentId' } },
      { $count: 'unique' },
    ]).catch((err) => {
      console.error('[dashboard-metrics] uniqueStudents failed:', err)
      return []
    }),

    // 14b. recurringStudents
    Conversation.aggregate([
      { $group: { _id: '$studentId', count: { $sum: 1 } } },
      { $match: { count: { $gt: 1 } } },
      { $count: 'recurring' },
    ]).catch((err) => {
      console.error('[dashboard-metrics] recurringStudents failed:', err)
      return []
    }),

    // 14c. totalStudents
    StudentUser.countDocuments().catch((err) => {
      console.error('[dashboard-metrics] totalStudents failed:', err)
      return 0
    }),

    // 14d. newStudentsThisMonth
    StudentUser.countDocuments({ createdAt: { $gte: startOfThisMonth } }).catch((err) => {
      console.error('[dashboard-metrics] newStudentsThisMonth failed:', err)
      return 0
    }),

    // ------------------------------------------------------------------
    // Section G
    // ------------------------------------------------------------------

    // 15a. followUpStats
    FollowUp.aggregate([
      { $group: { _id: '$result', count: { $sum: 1 } } },
    ]).catch((err) => {
      console.error('[dashboard-metrics] followUpStats failed:', err)
      return []
    }),

    // 15b. totalFollowUps
    FollowUp.countDocuments().catch((err) => {
      console.error('[dashboard-metrics] totalFollowUps failed:', err)
      return 0
    }),

    // 15c. closedConversations (for rate denominator)
    Conversation.countDocuments({ status: 'closed' }).catch((err) => {
      console.error('[dashboard-metrics] closedConversations count failed:', err)
      return 0
    }),
  ])

  // -------------------------------------------------------------------------
  // Section A — shape raw aggregation results
  // -------------------------------------------------------------------------

  // 1. statusCounts
  const statusMap = {}
  for (const entry of statusCountsRaw) {
    statusMap[entry._id] = entry.count
  }
  const statusOpen = statusMap['open'] ?? 0
  const statusActive = statusMap['active'] ?? 0
  const statusWaitingStudent = statusMap['waiting_student'] ?? 0
  const statusResolved = statusMap['resolved'] ?? 0
  const statusClosed = statusMap['closed'] ?? 0
  const statusTotal =
    statusOpen + statusActive + statusWaitingStudent + statusResolved + statusClosed

  // 2. satisfactionOverall
  const satRaw = satisfactionOverallRaw[0] ?? null
  const avgStart = satRaw?.avgStart ?? null
  const satTotal = satRaw?.total ?? 0
  const promoters = satRaw?.promoters ?? 0
  const detractors = satRaw?.detractors ?? 0
  const withEnd = satRaw?.withSatisfactionEnd ?? 0
  const positiveEnd = satRaw?.positiveEnd ?? 0
  const neutralEnd = satRaw?.neutralEnd ?? 0
  const negativeEnd = satRaw?.negativeEnd ?? 0
  // NPS = ((promoters - detractors) / total) * 100, clamped to integer
  const nps =
    satTotal > 0 ? Math.round(((promoters - detractors) / satTotal) * 100) : null

  // 3. resolutionData
  const resRaw = resolutionDataRaw[0] ?? null
  const resTotal = resRaw?.total ?? 0
  const resClosed = resRaw?.closed ?? 0
  const resResolved = resRaw?.resolved ?? 0
  const resImproved = resRaw?.improved ?? 0
  const resWorsened = resRaw?.worsened ?? 0
  const resUnchanged = resRaw?.unchanged ?? 0
  const resWithEnd = resRaw?.withEnd ?? 0
  const resRate = resTotal > 0 ? (resClosed / resTotal) * 100 : 0
  const improvementRate = resWithEnd > 0 ? (resImproved / resWithEnd) * 100 : 0

  // 4. avgResolutionTimeMs
  const avgResolutionTimeMs = avgResolutionTimeRaw[0]?.avgMs ?? null

  // 5. avgFirstResponseTimeMs
  const avgFirstResponseTimeMs = firstResponseTimeRaw[0]?.avgMs ?? null

  // -------------------------------------------------------------------------
  // Section C — byCategory
  // -------------------------------------------------------------------------

  const byCategory = byCategoryRaw.map((row) => ({
    category: row._id,
    count: row.count ?? 0,
    avgSatisfaction: row.avgSatisfaction ?? null,
    avgSatisfactionEnd: row.avgSatisfactionEnd ?? null,
    improved: row.improved ?? 0,
    worsened: row.worsened ?? 0,
    withEnd: row.withEnd ?? 0,
  }))

  // -------------------------------------------------------------------------
  // Section D — byManager
  // -------------------------------------------------------------------------

  const byManager = byManagerRaw.map((row) => ({
    managerId: row._id,
    name: row.name ?? null,
    total: row.total ?? 0,
    closed: row.closed ?? 0,
    active: row.active ?? 0,
    avgSatisfactionEnd: row.avgSatisfactionEnd ?? null,
    improved: row.improved ?? 0,
    withEnd: row.withEnd ?? 0,
  }))

  // -------------------------------------------------------------------------
  // Section E — temporal trends
  // -------------------------------------------------------------------------

  const weeklyVolume = weeklyVolumeRaw.map((row) => ({
    year: row._id?.year ?? null,
    week: row._id?.week ?? null,
    count: row.count ?? 0,
    avgSatisfaction: row.avgSatisfaction ?? null,
  }))

  const byDayOfWeek = byDayOfWeekRaw.map((row) => ({
    day: row._id,
    count: row.count ?? 0,
  }))

  const period = {
    thisWeek: thisWeekCount,
    lastWeek: lastWeekCount,
    weekChange: thisWeekCount - lastWeekCount,
    thisMonth: thisMonthCount,
    lastMonth: lastMonthCount,
    monthChange: thisMonthCount - lastMonthCount,
  }

  // -------------------------------------------------------------------------
  // Section F — students
  // -------------------------------------------------------------------------

  const uniqueStudents = uniqueStudentsRaw[0]?.unique ?? 0
  const recurringStudents = recurringStudentsRaw[0]?.recurring ?? 0

  // -------------------------------------------------------------------------
  // Section G — follow-ups
  // -------------------------------------------------------------------------

  const followUpMap = {}
  for (const entry of followUpStatsRaw) {
    followUpMap[entry._id] = entry.count
  }
  const followUpResolved = followUpMap['resolved'] ?? 0
  const followUpPartial = followUpMap['partial'] ?? 0
  const followUpUnresolved = followUpMap['unresolved'] ?? 0
  const followUpRate =
    closedConversations > 0 ? (totalFollowUps / closedConversations) * 100 : 0
  const closedWithout = Math.max(0, closedConversations - totalFollowUps)

  // -------------------------------------------------------------------------
  // Assemble and return final structure
  // -------------------------------------------------------------------------

  return {
    // Section A
    status: {
      open: statusOpen,
      active: statusActive,
      waiting_student: statusWaitingStudent,
      resolved: statusResolved,
      closed: statusClosed,
      total: statusTotal,
    },
    satisfaction: {
      avgStart,
      nps,
      promoters,
      detractors,
      withEnd,
      positiveEnd,
      neutralEnd,
      negativeEnd,
    },
    resolution: {
      total: resTotal,
      closed: resClosed,
      resolved: resResolved,
      rate: resRate,
      improved: resImproved,
      worsened: resWorsened,
      unchanged: resUnchanged,
      improvementRate,
    },
    avgResolutionTimeMs,
    avgFirstResponseTimeMs,

    // Section B
    alerts: {
      staleOpen,
      noManagerReply,
      resolvedAwaitingRating,
    },

    // Section C
    byCategory,

    // Section D
    byManager,

    // Section E
    weeklyVolume,
    byDayOfWeek,
    period,

    // Section F
    students: {
      total: totalStudents,
      unique: uniqueStudents,
      recurring: recurringStudents,
      newThisMonth: newStudentsThisMonth,
    },

    // Section G
    followUp: {
      total: totalFollowUps,
      resolved: followUpResolved,
      partial: followUpPartial,
      unresolved: followUpUnresolved,
      rate: followUpRate,
      closedWithout,
    },
  }
}
