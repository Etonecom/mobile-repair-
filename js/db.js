/* Firebase Firestore adapter. The rest of the app uses this small document/collection API. */

let firebaseApp=null;

async function connectDb(){
  try{
    if(!window.firebase||!window.FIREBASE_CONFIG)return null;
    const cfg=window.FIREBASE_CONFIG;
    if(!cfg.apiKey||!cfg.projectId)return null;
    firebaseApp=firebase.apps.length?firebase.app():firebase.initializeApp(cfg);
    if(!firebase.auth().currentUser)await firebase.auth().signInAnonymously();
    return firebase.firestore();
  }catch(e){
    console.error('Firebase connection failed',e);
    return null;
  }
}
