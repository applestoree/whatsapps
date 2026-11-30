export function isValidWhatsAppId(value:string):boolean{return /^\\d{6,20}$/.test(value.trim())}
export function isValidTextMessage(value:string):boolean{return value.trim().length>0&&value.length<=4096}
