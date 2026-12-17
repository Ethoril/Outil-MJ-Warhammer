// Garder le vrai module de connexion et simuler le SDK dans le navigateur, sans compte distant.
export async function simulerFirebaseDeconnecte(context, scenario) {
  await context.route('**/vendor/firebase/firebase-app.js', route => route.fulfill({ contentType: 'text/javascript', body: `export const initializeApp=()=>{${scenario.uninitialized ? "throw Error('SDK initialization fixture');" : 'return {};'}};` }));
  await context.route('**/vendor/firebase/firebase-database.js', route => route.fulfill({ contentType: 'text/javascript', body: 'export const getDatabase=()=>({}),ref=()=>({}),get=()=>{},runTransaction=()=>{},onValue=()=>{},set=()=>{},update=()=>{};' }));
  await context.route('**/vendor/firebase/firebase-auth.js', route => route.fulfill({ contentType: 'text/javascript', body: `
    export class GoogleAuthProvider {}
    export const getAuth=()=>({}), signOut=()=>Promise.resolve();
    export const onAuthStateChanged=(auth,callback)=>{queueMicrotask(()=>callback(null));return ()=>{};};
    export const onIdTokenChanged=onAuthStateChanged;
    export const signInWithPopup=()=>{
      window.sdkCalls=(window.sdkCalls||0)+1;
      window.sdkActivation=navigator.userActivation.isActive;
      const error=Object.assign(Error('secret-email@example.test secret-token'),{code:${JSON.stringify(scenario.code)},customData:{email:'secret-email@example.test',credential:'secret-token'}});
      ${scenario.synchronous ? 'throw error;' : 'return Promise.reject(error);'}
    };
  ` }));
}
