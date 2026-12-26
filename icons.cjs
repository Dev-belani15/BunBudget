const fs=require('node:fs')
const {Resvg}=require('@resvg/resvg-js')
const bunny=fs.readFileSync('www/bun.svg','utf8').split('175">')[1].split('</svg>')[0]
for(const root of ['android/app/src/main/res','ios/App/App/Assets.xcassets']){
 for(const file of fs.readdirSync(root,{recursive:true})){
  if(!file.endsWith('.png'))continue
  const path=root+'/'+file, original=fs.readFileSync(path)
  const w=original.readUInt32BE(16),h=original.readUInt32BE(20)
  const splash=file.includes('splash'), fg=file.includes('foreground')
  const scale=Math.min(w,h)*(fg?.58:splash?.25:.8)/180
  const bg=fg?'':`<rect width="100%" height="100%" rx="${file.includes('round')?w/2:0}" fill="#7148db"/>`
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${bg}<g transform="translate(${w/2} ${h/2}) scale(${scale}) translate(-90 -86)">${bunny}</g></svg>`
  fs.writeFileSync(path,new Resvg(svg).render().asPng())
 }
}
