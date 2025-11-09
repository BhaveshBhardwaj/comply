import { NextResponse } from 'next/server'

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000'

export async function POST() {
  try {
    const response = await fetch(`${BACKEND_URL}/api/find-simple-gaps`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    })
    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error finding gaps:', error)
    return NextResponse.json({ error: 'Failed to find gaps' }, { status: 500 })
  }
}
