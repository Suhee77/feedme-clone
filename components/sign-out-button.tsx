'use client'

import { useRouter } from 'next/navigation'

import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'

export function SignOutButton() {
  const router = useRouter()

  const signOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
    // 서버에서 그려진 공유 헤더를 로그아웃 상태로 다시 그린다.
    router.refresh()
  }

  return (
    <Button variant="outline" onClick={signOut}>
      로그아웃
    </Button>
  )
}
