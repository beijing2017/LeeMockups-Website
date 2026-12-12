// This standalone editor runs outside the React layout.
function allowed(){
  const c=JSON.parse(localStorage.getItem("leemockups-tracking-consent")||"null");
  return !navigator.globalPrivacyControl && c?.analytics===true && c?.advertising===true;
}
let tag;
export async function reportUpload(sku){
  try {
    if(!allowed() || !/^LM-VM-[A-Z]{3}-\d{3}$/.test(sku))return;
    tag ??= fetch("/composer-analytics.json").then(r=>r.json()).then(({measurementId:id})=>{
      if(!allowed() || !/^G-[A-Z0-9]+$/.test(id))return;
      window.dataLayer ||= [];
      const send=function(){window.dataLayer.push(arguments)};
      const sync=()=>{
        const state=allowed()?"granted":"denied";
        window["ga-disable-"+id]=state==="denied";
        send("consent","update",{analytics_storage:state,ad_storage:state,ad_user_data:state,ad_personalization:state});
      };
      window.addEventListener("storage",sync);
      sync();
      send("js",new Date());
      send("config",id,{send_page_view:false,page_location:location.origin+"/composer/",page_referrer:""});
      const script=document.createElement("script");
      script.src="https://www.googletagmanager.com/gtag/js?id="+id;
      script.referrerPolicy="no-referrer";
      document.head.append(script);
      return send;
    });
    const send=await tag;
    if(allowed())send?.("event","design_upload",{sku,mode:"video",design_source:"user"});
  } catch { /* Never interrupt the editor. */ }
}
