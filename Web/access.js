const guest=location.pathname==='/guest'
const independent=location.pathname==='/play'
const authClient=independent?window.ascendAuth:null
async function leaveHero(){
 if(guest){storeLocal();location.replace('/access');return}
 if(!exitAccount())return
 if(independent){
  const {error}=await authClient.signOut({scope:'local'})
  if(error){alert('Sign out failed. Reconnect and try again.');location.reload();return}
  location.replace('/access')
 }else location.href='/signout-with-chatgpt?returnTo=/access'
}
async function credentials(){
 if(!independent)return {}
 const {data:{session}}=await authClient.getSession()
 if(!session || (identity && identity.user!=='sb:'+session.user.id))throw Error('Session changed')
 return {'X-Ascend-Token':session.access_token}
}
