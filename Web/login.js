const form=document.querySelector('#login')
const message=document.querySelector('#notice')
const client=window.ascendAuth
const redirect=location.origin+'/access'
const password=form.elements.password
const emailField=form.elements.email
const submit=form.querySelector('[type=submit]')
function mode(value){
 form.dataset.mode=value
 password.hidden=value==='forgot'
 password.required=!password.hidden
 password.autocomplete=value==='login'?'current-password':'new-password'
 emailField.hidden=value==='reset'
 emailField.required=!emailField.hidden
 submit.textContent={login:'Sign in with email',signup:'Create account',forgot:'Send reset link',reset:'Save new password'}[value]
 for(const button of form.querySelectorAll('[data-action]'))button.hidden=button.dataset.action===value||value==='reset'
 message.textContent=''
}
mode('login')
for(const button of form.querySelectorAll('[data-action]'))button.onclick=()=>mode(button.dataset.action)
client.onAuthStateChange((event,session)=>{
 if(event==='PASSWORD_RECOVERY'||(session&&location.pathname==='/reset'))mode('reset')
 else if(session&&form.dataset.mode!=='reset'&&['INITIAL_SESSION','SIGNED_IN'].includes(event))location.replace('/play')
})
form.onsubmit=async e=>{
 e.preventDefault()
 const action=form.dataset.mode,email=emailField.value.trim(),values={email,password:password.value}
 submit.disabled=true
 try{
 const result=await ({
 login:()=>client.signInWithPassword(values),
 signup:()=>client.signUp({...values,options:{emailRedirectTo:redirect}}),
 forgot:()=>client.resetPasswordForEmail(email,{redirectTo:location.origin+'/reset'}),
 reset:()=>client.updateUser({password:password.value})
 })[action]()
 if(result.error)throw result.error
 if(action==='reset'||result.data?.session)location.replace('/play')
 else {mode('login');message.textContent='Check your inbox for the link. Open it in this browser.'}
 }catch(err){message.textContent=err.message}finally{submit.disabled=false}
}
document.querySelector('#google')?.addEventListener('click',async()=>{
 const {error}=await client.signInWithOAuth({provider:'google',options:{redirectTo:redirect}})
 if(error)message.textContent=error.message
})
