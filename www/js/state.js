/* Application state (single place for all mutable variables) */

let db=null,uid=null,me=null,mode='in',entries=[],recs=[],applied={},loaded=false,dataError='',dataPartial=false,day=today(),tab='today',shown='',type='in',pay='cash',range=7,delId=null,editId=null,unsubs=[],tm=null,chipL=[];
const app=$('#app');
