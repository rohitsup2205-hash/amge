export async function verifyAccount(token, send = fetch) {
  if (!token?.trim()) throw new Error('APIFY_TOKEN is required')
  const response = await send('https://api.apify.com/v2/users/me', {
    headers: {Authorization: 'Bearer ' + token},
    redirect: 'error',
    signal: AbortSignal.timeout(10000)
  })
  if (!response.ok) throw new Error('Apify returned HTTP ' + response.status)
  if ((await response.json()).data?.username !== 'tuneful_addax') {
    throw new Error('Unexpected Apify account')
  }
}

if (import.meta.main) {
  try {
    await verifyAccount(process.env.APIFY_TOKEN)
    console.log('Verified Apify account tuneful_addax')
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
