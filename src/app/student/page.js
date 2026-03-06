import { getStudentConversations } from '@/app/actions/getStudentConversations'
import { StudentHomeClient } from './StudentHomeClient'

export const metadata = {
  title: 'Minhas Conversas — KaizenComm',
}

export default async function StudentHomePage() {
  const result = await getStudentConversations()

  const conversations = result.success ? result.data : []

  return <StudentHomeClient conversations={conversations} />
}
