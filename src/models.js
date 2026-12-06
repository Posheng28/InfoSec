/* three.js r128 globals. Units: 1 = 100 mm; front = +Z; up = +Y. */
(function () {
  'use strict';
  window.CyberModels = { build };
  function build(T, options = {}) {
    const root = new T.Group(), nodes = {}, anchors = {}, batches = new Map();
    root.name = 'cyber';
    const textures = [], fans = [], ledMeshes = [];
    let seed = 16417;
    function random() { seed = (1664525 * seed + 1013904223) >>> 0; return seed / 4294967296; }
    const V = (x=0,y=0,z=0) => new T.Vector3(x,y,z);
    const mat = (color, metalness=0, roughness=.5, extra={}) => new T.MeshStandardMaterial({color,metalness,roughness,envMapIntensity:.55,...extra});
    const M = {
      paint:mat(0x090d11,.3,.67), black:mat(0x080c10,.15,.62), rubber:mat(0x14191b,0,.82),
      steel:mat(0x939fa7,1,.32), aluminum:mat(0xb5c0c8,1,.35), gold:mat(0xd8b65b,1,.3),
      copper:mat(0xb87940,1,.36), pcb:mat(0x075d35,.15,.45), chip:mat(0x181b20,.08,.78),
      white:mat(0xc4d0d2,.25,.6), yellow:mat(0xd8a42e,.5,.42), blue:mat(0x196d9a,.45,.4),
      led:mat(0x70ffe0,0,.3,{emissive:0x20dcb0,emissiveIntensity:2}),
      amber:mat(0xffbc4d,0,.3,{emissive:0xe88713,emissiveIntensity:1.3})
    };
    const cube = T.RoundedBoxGeometry ? new T.RoundedBoxGeometry(1,1,1,1,.035) : new T.BoxGeometry(1,1,1);
    const cylinder = new T.CylinderGeometry(1,1,1,16), sphere = new T.SphereGeometry(1,8,6);
    const dummy = new T.Object3D();
    function group(name,parent=root,x=0,y=0,z=0) {
      const g=new T.Group(); g.name=name; g.position.set(x,y,z); parent.add(g);
      if(name) nodes[name]=g; return g;
    }
    // Batch by parent and material: movable assemblies keep their own local coordinates.
    function instance(parent,geometry,material,pos,scale,rotation=[0,0,0],color=null) {
      const key=parent.uuid+geometry.uuid+material.uuid;
      if(!batches.has(key)) batches.set(key,{parent,geometry,material,items:[]});
      batches.get(key).items.push({pos,scale,rotation,color});
    }
    function box(p,m,x,y,z,w,h,d,r=[0,0,0]) { instance(p,cube,m,[x,y,z],[w,h,d],r); }
    function cyl(p,m,x,y,z,r,h,rot=[0,0,0]) { instance(p,cylinder,m,[x,y,z],[r,h,r],rot); }
    function dot(p,x,y,z,r=.025,m=M.led) { instance(p,sphere,m,[x,y,z],[r,r,r]); }
    function mesh(p,g,m,x=0,y=0,z=0) { const o=new T.Mesh(g,m); o.position.set(x,y,z);o.receiveShadow=true;p.add(o); return o; }
    function tex(paint) {
      const c=document.createElement('canvas'); c.width=c.height=2048;
      const ctx=c.getContext('2d'); paint(ctx,2048);
      const t=new T.CanvasTexture(c); t.anisotropy=options.anisotropy || 1; t.encoding=T.sRGBEncoding;
      textures.push(t); return t;
    }
    const labels=['BMC','RoT','SPI / BMC','SPI / BIOS','TPM','DDR4','DC-SCM  01','OCP 3.0','M.2 / NVMe','CPU 01','CPU 02','CRYPTO','PUF','TOR / 56 PORT','SECURE GATEWAY','COMPUTE / 01','GPU / 08','MANAGEMENT','J12','PCIe 4.0','POWER / 800W','SERVICE','NVMe','CONSOLE'];
    const labelTexture=tex((c)=>{
      c.fillStyle='#181b20';c.fillRect(0,0,2048,2048);
      for(let i=0;i<labels.length;i++) { const x=(i%4)*512,y=Math.floor(i/4)*256;
        c.fillStyle='#a7adb0';c.font='bold 40px monospace';c.fillText(labels[i],x+28,y+85);
        c.fillStyle='#707a7d';c.font='20px monospace';c.fillText('REV 1.2  /  0648',x+28,y+130);c.fillText('ASSEMBLY  •  RoHS',x+28,y+168);
        c.beginPath();c.arc(x+30,y+215,7,0,Math.PI*2);c.fill();
      }
    });
    const labelMat=mat(0xffffff,.1,.76,{map:labelTexture});
    function label(p,text,x,y,z,w,d,top=true) {
      const i=Math.max(0,labels.indexOf(text)),g=new T.PlaneGeometry(w,d),uv=g.attributes.uv;
      for(let k=0;k<uv.count;k++) uv.setXY(k,(i%4+uv.getX(k))/4,1-(Math.floor(i/4)+1-uv.getY(k))/8);
      const o=mesh(p,g,labelMat,x,y,z); if(top)o.rotation.x=-Math.PI/2; return o;
    }
    const pcbTexture=tex((c)=>{
      c.fillStyle='#075735';c.fillRect(0,0,2048,2048);
      for(let i=0;i<1050;i++) {
        const x=24+random()*2000,y=24+random()*2000,l=15+random()*170;
        c.strokeStyle=i%3?'#18734b':'#267e56';c.lineWidth=1+random()*2;
        c.beginPath();c.moveTo(x,y);c.lineTo(x+l,y);c.lineTo(x+l+30,y+30);c.lineTo(x+l+30,y+75);c.stroke();
        c.fillStyle='#b49d5b';c.beginPath();c.arc(x,y,3,0,7);c.fill();c.fillStyle='#102f23';c.beginPath();c.arc(x,y,1.4,0,7);c.fill();
      }
      c.font='18px monospace';c.fillStyle='#c9d7bd';
      for(let i=0;i<130;i++){const x=random()*1950,y=random()*2000;c.fillText(['R','C','J','U'][i%4]+(i+12),x,y);c.strokeStyle='#aabda5';c.strokeRect(x,y+6,25,10);}
      c.lineWidth=4;c.strokeStyle='#b6c9b1';c.strokeRect(15,15,2018,2018);
    });
    const pcbSurface=mat(0x87b59c,.1,.45,{map:pcbTexture});
    function pcb(p,w,d,x=0,y=0,z=0) {
      box(p,M.pcb,x,y,z,w,.016,d);
      const o=mesh(p,new T.PlaneGeometry(w-.008,d-.008),pcbSurface,x,y+.0085,z);o.rotation.x=-Math.PI/2;
    }
    const perforation=tex((c)=>{
      c.fillStyle='#fff';c.fillRect(0,0,2048,2048);c.fillStyle='#000';
      for(let y=0;y<2048;y+=32)for(let x=0;x<2048;x+=28){c.beginPath();c.arc(x+(y%64?14:0),y,9,0,7);c.fill();}
    });perforation.encoding=T.LinearEncoding;perforation.wrapS=perforation.wrapT=T.RepeatWrapping;
    const perforated=mat(0x121a20,.35,.64,{alphaMap:perforation,alphaTest:.5,side:T.DoubleSide});
    function perforatedSheet(w,h) {
      const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)*h/w);
      return g;
    }
    function screw(p,x,y,z,r=.032,front=false) {
      cyl(p,M.steel,x,y,z,r,.012,front?[Math.PI/2,0,0]:[0,0,0]);
      box(p,M.black,x,y+(front?0:.007),z+(front?.008:0),r*1.2,front?.006:.002,front?.002:.006);
    }
    function flush() {
      batches.forEach(b=>{
        const im=new T.InstancedMesh(b.geometry.clone(),b.material,b.items.length),bounds=new T.Box3();
        if(!b.geometry.boundingBox)b.geometry.computeBoundingBox();
        b.items.forEach((v,i)=>{dummy.position.fromArray(v.pos);dummy.scale.fromArray(v.scale);dummy.rotation.set(...v.rotation);dummy.updateMatrix();im.setMatrixAt(i,dummy.matrix);bounds.union(b.geometry.boundingBox.clone().applyMatrix4(dummy.matrix));if(v.color)im.setColorAt(i,new T.Color(v.color));});
        im.geometry.boundingBox=bounds;
        im.geometry.boundingSphere=bounds.getBoundingSphere(new T.Sphere());
        im.instanceMatrix.needsUpdate=true;im.frustumCulled=true;im.receiveShadow=true;
        im.castShadow=b.parent!==nodes.dc && b.parent!==nodes.floor && b.parent!==nodes.racks && b.material!==M.led;
        b.parent.add(im);
        if(b.material===M.led)ledMeshes.push(im);
      });
      batches.clear();
    }
    function room() {
      const dc=group('dc'),rack=group('rackMain',dc);
      const tile=mat(0x707c83,.32,.57),floor=group('floor',dc);
      // Keep the 600 mm tile grid inside x=[-21,21], z=[-15,27].
      // The enlarged die and cryostat are separate exhibits, without room flooring.
      for(let ix=-3;ix<=3;ix++)for(let iz=-2;iz<=4;iz++){
        const x=ix*6,z=iz*6;box(floor,tile,x,-.12,z,5.97,.22,5.97);
        if((ix+iz)%4===0){const p=mesh(floor,new T.PlaneGeometry(5.65,5.65),perforated,x,.002,z);p.rotation.x=-Math.PI/2;}
      }
      function frame(p,door) {
        for(const x of [-2.88,2.88])for(const z of [-4.85,4.85])box(p,M.paint,x,10,z,.24,20,.3);
        for(const y of [.2,19.85]){box(p,M.paint,0,y,0,6,.3,10);}
        for(const x of [-2.7,2.7]){
          box(p,M.steel,x,10,4.65,.12,18.8,.09);
          for(let u=0;u<42;u++)for(let h=0;h<3;h++)box(p,M.black,x,.76+u*.445+h*.115,4.704,.065,.065,.007);
        }
        if(door) {
          const d=mesh(p,perforatedSheet(5.4,18.9),perforated,0,10,5.04);
          box(p,M.paint,2.62,10,5.08,.12,18.9,.12);box(p,M.steel,2.4,10,5.17,.09,1.2,.1);
        }
        box(p,M.paint,-2.96,10,0,.08,19.6,9.8);box(p,M.paint,2.96,10,0,.08,19.6,9.8);
      }
      frame(rack,false);
      // The other eleven cabinets share one batch parent, including their perforated doors.
      const fleet=group('racks',dc);const doorGeometries=[];
      for(let row=0;row<2;row++)for(let j=0;j<6;j++){
        const x=(j-2)*6.25,z=row*30;if(row===0&&j===2)continue;
        for(const dx of [-2.88,2.88])box(fleet,M.paint,x+dx,10,z,.24,20,10);
        for(const y of [.18,19.85])box(fleet,M.paint,x,y,z,6,.28,10);
        const front=z+(row?-5.02:5.02);
        const dg=perforatedSheet(5.5,19);dg.rotateY(row?Math.PI:0);dg.translate(x,10,front);doorGeometries.push(dg);
        for(let u=0;u<21;u++){
          box(fleet,M.paint,x,1+u*.86,front+(row?.12:-.12),5.4,.79,.15);
          for(let k=0;k<8;k++){box(fleet,M.black,x-2.25+k*.64,1+u*.86,front+(row?.08:-.08),.59,.64,.04);dot(fleet,x-2.4+k*.64,1.15+u*.86,front+(row?-.02:.02),.025);}
        }
        box(fleet,M.steel,x+2.45,10,front,.08,1.2,.14);
      }
      if(T.BufferGeometryUtils)mesh(fleet,T.BufferGeometryUtils.mergeBufferGeometries(doorGeometries),perforated);
      const cableTrays=group('cableTrays',dc);
      for(const z of [7,23]){
        box(cableTrays,M.yellow,3,22,z,38,.18,1.3);
        for(const dz of [-.65,.65])box(cableTrays,M.yellow,3,22.35,z+dz,38,.7,.08);
        for(let x=-14;x<=21.5;x+=1.2)box(cableTrays,M.yellow,x,22.05,z,.07,.1,1.25);
        for(let k=0;k<8;k++)box(cableTrays,k%2?M.yellow:M.blue,3,22.2,z-.45+k*.12,37,.045,.045);
      }
      return rack;
    }
    const rack=room();
    function port(p,x,y,z,w=.14,h=.11,rj=false) {
      box(p,M.steel,x,y,z,w+.022,h+.024,.05);
      box(p,M.black,x,y,z+.029,w,h,.02);
      box(p,M.rubber,x,y-h*.28,z+.043,w*.65,h*.35,.01);
      for(let k=0;k<(rj?8:4);k++)box(p,M.gold,x-w*.3+k*w*.6/(rj?7:3),y-h*.2,z+.048,.006,.024,.008);
      dot(p,x-w*.35,y+h*.75,z+.03,.012);
    }
    function appliance(name,y,kind) {
      const p=group(name,rack,0,y,0),height=.42;
      box(p,M.steel,0,0,.45,4.45,height,8.6);box(p,M.paint,0,0,4.75,5.38,height,.16);
      for(const x of [-2.52,2.52]){screw(p,x,0,4.85,.045,true);box(p,M.steel,x,0,4.9,.09,.25,.08);}
      if(kind==='tor'){
        for(let i=0;i<48;i++)port(p,-1.73+(i%24)*.128,(i<24?.095:-.095),4.86,.101,.105);
        for(let i=0;i<8;i++)port(p,1.55+(i%4)*.19,i<4?.095:-.095,4.86,.155,.11);
        label(p,'TOR / 56 PORT',-2.13,0,4.84,.4,.2,false);
      } else {
        for(let i=0;i<8;i++)port(p,-.52+i*.22,0,4.86,.16,.135,true);
        for(let i=0;i<4;i++)port(p,1.44+i*.19,0,4.86,.13,.12);
        box(p,M.black,-1.53,0,4.86,.6,.23,.02);
        const screen=mesh(p,new T.PlaneGeometry(.52,.17),screenMat,-1.53,0,4.88);screen.userData.screen='status';
        port(p,-.87,0,4.86,.16,.13,true);dot(p,-2.16,.07,4.86,.025);dot(p,-2.16,-.07,4.86,.02,M.amber);
        label(p,'SECURE GATEWAY',-1.55,.145,4.85,.61,.08,false);
      }
      return p;
    }
    const screenTexture=tex((c)=>{
      c.fillStyle='#061c22';c.fillRect(0,0,2048,2048);c.strokeStyle='#408b99';c.lineWidth=5;
      for(let y=0;y<2048;y+=32){c.strokeStyle='rgba(65,129,140,.15)';c.beginPath();c.moveTo(0,y);c.lineTo(2048,y);c.stroke();}
      c.fillStyle='#a3e9d9';c.font='bold 200px monospace';c.fillText('SYSTEM OK',80,450);c.font='120px monospace';c.fillText('LINK  10G',80,820);c.fillText('SECURE BOOT',80,1150);c.fillText('●  ACTIVE',80,1570);
    });
    const screenMat=mat(0xffffff,.05,.32,{map:screenTexture,emissive:0x4fa49e,emissiveMap:screenTexture,emissiveIntensity:.65});
    appliance('tor',18.9,'tor');appliance('fw',18.35,'fw');
    function drives(p,y,count=16,h=.72) {
      for(let i=0;i<count;i++) {
        const x=-2.28+(i%8)*.65,yy=y+(count>8?(i<8?.205:-.205):0);
        box(p,M.black,x,yy,4.85,.61,count>8?.37:h,.2);
        box(p,M.steel,x,yy,4.968,.56,count>8?.31:h-.05,.025);
        box(p,M.paint,x+.08,yy,4.992,.34,count>8?.26:h-.12,.026);
        box(p,M.rubber,x-.19,yy,5.025,.055,count>8?.22:h-.18,.055);
        box(p,M.blue,x+.22,yy,5.02,.045,.16,.04);
        dot(p,x-.19,yy+.09,5.055,.017);dot(p,x-.19,yy-.06,5.055,.012,M.amber);
        for(let k=0;k<4;k++)box(p,M.black,x-.04+k*.06,yy,5.01,.022,count>8?.17:h-.22,.005);
      }
    }
    const servers=group('servers',rack);
    for(let i=0;i<7;i++){
      const y=17.35-i*.95;box(servers,M.steel,0,y,0,4.5,.86,9.4);box(servers,M.paint,0,y,4.72,5.4,.86,.16);drives(servers,y);
    }
    const srvOpen=group('srvOpen',rack,0,9.85,0),srvTray=group('srvTray',srvOpen);
    box(srvTray,M.steel,0,0,0,4.5,.035,9.5);
    for(const x of [-2.26,2.26]){box(srvTray,M.steel,x,.18,0,.035,.4,9.5);box(srvOpen,M.steel,x*1.06,.04,.2,.08,.12,9.1);}
    box(srvTray,M.paint,0,.17,4.75,5.4,.42,.13);drives(srvTray,.17,8,.35);
    const srvLid=group('srvLid',srvTray,0,.43,0);
    box(srvLid,M.steel,0,0,0,4.51,.025,9.5);
    for(const x of [-2.1,2.1])for(const z of [-4.4,4.4])screw(srvLid,x,.018,z);
    label(srvLid,'COMPUTE / 01',0,.014,2,1.4,.7);
    const gpuSrv=group('gpuSrv',rack,0,5.8,0),gpuTray=group('gpuTray',gpuSrv);
    box(gpuTray,M.steel,0,-1.6,0,4.6,.06,9.4);
    for(const x of [-2.32,2.32])box(gpuTray,M.steel,x,0,0,.04,3.55,9.4);
    box(gpuTray,M.paint,0,0,4.75,5.4,3.55,.15);
    function fanWall(p,x,y,z,r=.38) {
      box(p,M.black,x,y,z,r*2.18,r*2.18,.22);
      const ring=mesh(p,new T.TorusGeometry(r,.025,6,24),M.steel,x,y,z+.13);
      cyl(p,M.chip,x,y,z+.15,r*.26,.08,[Math.PI/2,0,0]);
      for(let k=0;k<7;k++){
        const a=k*Math.PI*2/7;box(p,M.paint,x+Math.cos(a)*r*.5,y+Math.sin(a)*r*.5,z+.14,r*.65,r*.24,.035,[0,.2,a+.7]);
      }
      for(const dx of [-1,1])for(const dy of [-1,1])screw(p,x+dx*r*.88,y+dy*r*.88,z+.14,r*.06,true);
    }
    for(let y=0;y<4;y++)for(let x=0;x<6;x++)fanWall(gpuTray,-1.96+x*.78,-1.17+y*.78,4.86,.33);
    nodes.gpuModules=[];
    for(let i=0;i<8;i++){
      const x=-1.7+(i%4)*1.12,z=-2.5+Math.floor(i/4)*3.8;
      // GPU modules share the tray batch, with named mounting points for integration.
      const marker=group('',gpuTray,x,-1.1,z);marker.name='gpuModule'+i;nodes.gpuModules.push(marker);
      pcb(gpuTray,.97,3.35,x,-1.35,z);box(gpuTray,M.aluminum,x,-.85,z,.83,.18,2.9);
      for(let f=0;f<20;f++)box(gpuTray,M.aluminum,x-.38+f*.04,-.2,z,.018,1.15,2.85);
      for(const dz of [-1.3,1.3])box(gpuTray,M.copper,x,-.7,z+dz,.79,.08,.13);
      box(gpuTray,M.black,x,-1.1,z+1.45,.45,.2,.19);
    }
    for(let i=0;i<3;i++){const y=1.1+i*.9;box(servers,M.paint,0,y,4.77,5.4,.82,.16);drives(servers,y);}
    const board=group('board',srvTray,0,.065,-.6);
    pcb(board,4.3,6);
    for(const x of [-2,0,2])for(const z of [-2.85,2.85]){cyl(board,M.gold,x,.012,z,.055,.009);screw(board,x,.025,z,.027);}
    nodes.cpus=[];nodes.dimms=[];
    for(let cpu=0;cpu<2;cpu++){
      const cx=cpu?1.02:-1.02;
      const marker=group('',board,cx,0,-.3);marker.name='cpu'+cpu;nodes.cpus.push(marker);
      box(board,M.black,cx,.035,-.3,.82,.05,.9);box(board,M.steel,cx,.067,-.3,.72,.018,.8);
      box(board,M.copper,cx,.09,-.3,.69,.03,.77);box(board,M.aluminum,cx,.12,-.3,.72,.035,.88);
      for(let i=0;i<30;i++)box(board,M.aluminum,cx-.35+i*.024,.233,-.3,.01,.19,.86);
      for(const dx of [-.37,.37])for(const dz of [-.44,.44])screw(board,cx+dx,.1,-.3+dz,.023);
      for(const side of [-1,1])for(let j=0;j<8;j++){
        const x=cx+side*(.48+j*.057);
        const d=group('',board,x,.025,-.3);d.name='dimm'+nodes.dimms.length;nodes.dimms.push(d);
        box(board,M.black,x,.027,-.3,.047,.035,1.4);
        box(board,M.pcb,x,.15,-.3,.016,.235,1.33);
        box(board,M.gold,x,.045,-.3,.019,.035,1.26);
        for(let k=0;k<8;k++)for(const face of [-1,1])box(board,M.chip,x+face*.014,.16,-.86+k*.16,.015,.14,.12);
        box(board,M.aluminum,x,.258,-.3,.023,.018,1.22);
        for(const z of [-1.01,.41])box(board,M.white,x,.07,z,.041,.09,.045);
      }
      label(board,cpu?'CPU 02':'CPU 01',cx,.01,.4,.38,.18);
    }
    // One instanced rotor batch animates all eight 40 mm fan cartridges.
    const fanBladeGeometry=new T.BoxGeometry(.14,.018,.06);
    const fanBlades=new T.InstancedMesh(fanBladeGeometry,M.paint,56);board.add(fanBlades);
    fanBlades.frustumCulled=false;
    for(let i=0;i<8;i++){
      const x=-1.61+i*.46,z=1.65;
      box(board,M.black,x,.2,z,.425,.39,.44);
      // Open circular face: black housing behind seven individually swept blades.
      const ring=mesh(board,new T.TorusGeometry(.174,.014,6,24),M.steel,x,.2,z+.23);
      cyl(board,M.chip,x,.2,z+.24,.045,.055,[Math.PI/2,0,0]);
      for(const dx of [-.175,.175])for(const dy of [-.16,.16])screw(board,x+dx,.2+dy,z+.235,.013,true);
      box(board,M.blue,x,.405,z,.16,.025,.1);fans.push({x,y:.2,z:z+.24});
    }
    for(const x of [-1.73,1.73]){
      box(board,M.steel,x,.16,-2.35,.72,.29,1.18);
      box(board,M.black,x,.17,-2.97,.62,.24,.035);
      label(board,'POWER / 800W',x,.312,-2.32,.58,.52);
      for(let k=0;k<7;k++)box(board,M.black,x-.25+k*.08,.16,-2.993,.028,.16,.006);
      box(board,M.yellow,x+.24,.19,-2.99,.045,.17,.05);
    }
    pcb(board,.62,.86,-.89,.055,-2.36);label(board,'OCP 3.0',-.89,.066,-2.37,.42,.22);
    box(board,M.aluminum,-.89,.1,-2.35,.38,.06,.43);
    for(let i=0;i<12;i++)box(board,M.aluminum,-1.06+i*.031,.17,-2.35,.013,.1,.43);
    port(board,-.89,.17,-2.86,.24,.14);
    box(board,M.pcb,.89,.16,-2.34,.02,.28,.95);
    box(board,M.black,.89,.3,-2.34,.05,.07,.86);
    for(let k=0;k<30;k++)box(board,M.gold,.905,.04,-2.74+k*.027,.005,.035,.014);
    pcb(board,.22,.8,1.35,.025,1.02);box(board,M.chip,1.35,.055,1.1,.16,.04,.25);box(board,M.chip,1.35,.055,.78,.16,.04,.2);
    label(board,'M.2 / NVMe',1.35,.079,1.1,.14,.2);screw(board,1.35,.04,1.39,.025);
    // VRMs, ceramic capacitors, inductors and connectors stay below the 1U lid.
    for(let i=0;i<100;i++){
      const x=-1.92+(i%25)*.16,z=.65+Math.floor(i/25)*.15;
      box(board,i%3?M.chip:M.rubber,x,.045,z,.095,.06,.08);
      for(const dx of [-.05,.05])box(board,M.steel,x+dx,.035,z,.018,.025,.065);
    }
    for(let i=0;i<80;i++){
      const x=-1.95+(i%20)*.2,z=-1.3-Math.floor(i/20)*.13;
      box(board,M.chip,x,.028,z,.08,.03,.04);
      for(const dx of [-.045,.045])box(board,M.steel,x+dx,.023,z,.012,.019,.04);
    }
    for(const x of [-1.8,-.9,0,.9,1.8]){box(board,M.black,x,.08,2.6,.65,.12,.2);for(let k=0;k<12;k++)box(board,M.gold,x-.27+k*.05,.145,2.6,.018,.015,.12);}
    const dcscm=group('dcscm',board,0,.075,-2.35);
    pcb(dcscm,1.1,.8);
    for(const x of [-.49,.49])for(const z of [-.34,.34]){
      cyl(dcscm,M.gold,x,.011,z,.032,.006);cyl(dcscm,M.steel,x,-.035,z,.022,.06);screw(dcscm,x,.022,z,.018);
    }
    for(let k=0;k<45;k++)box(dcscm,M.gold,-.44+k*.02,.012,.38,.013,.007,.09);
    function chip(name,parent,x,z,w,d,h,text) {
      const p=group(name,parent,x,.012,z);
      box(p,M.chip,0,h/2,0,w,h,d);
      label(p,text,0,h+.0006,0,w*.9,d*.9);
      dot(p,-w*.39,h+.001,d*.39,w*.025,M.white);
      return p;
    }
    const bmc=chip('bmc',dcscm,-.1,-.025,.19,.19,.024,'BMC');
    box(bmc,M.pcb,0,-.002,0,.207,.007,.207);
    for(let i=0;i<14;i++)for(let j=0;j<14;j++)cyl(bmc,M.steel,-.087+i*.0134,-.007,-.087+j*.0134,.004,.005);
    const rot=chip('rot',dcscm,.115,-.015,.06,.06,.01,'RoT');
    for(let i=0;i<6;i++)for(const side of [-1,1]){
      box(rot,M.steel,side*.03,.002,-.024+i*.0095,.006,.004,.005);
      box(rot,M.steel,-.024+i*.0095,.002,side*.03,.005,.004,.006);
    }
    nodes.flash=[];
    for(let i=0;i<2;i++){
      const p=chip('',dcscm,.1+i*.13,.145,.08,.06,.008,i?'SPI / BIOS':'SPI / BMC');p.name=i?'flashBIOS':'flashBMC';nodes.flash.push(p);
      for(let k=0;k<4;k++)for(const s of [-1,1])box(p,M.steel,-.028+k*.018,.002,s*.03,.01,.004,.009);
    }
    chip('dram',dcscm,-.32,-.015,.09,.135,.012,'DDR4');
    const tpm=group('tpm',dcscm,.33,.075,-.12);pcb(tpm,.25,.15);
    for(let i=0;i<7;i++)for(const z of [-.05,.05]){
      box(tpm,M.gold,-.09+i*.03,-.036,z,.009,.065,.009);box(dcscm,M.black,.24+i*.03,.02,-.12+z,.022,.035,.03);
    }
    chip('',tpm,0,0,.06,.06,.012,'TPM');label(tpm,'TPM',-.075,.01,0,.055,.055);
    for(let i=0;i<18;i++){const x=-.1+(i%9)*.025,z=i<9?.055:-.055;box(tpm,M.chip,x,.018,z,.012,.013,.006);}
    const mgmt=group('mgmtPorts',dcscm,-.28,.08,-.29);
    box(mgmt,M.steel,0,0,0,.165,.135,.19);port(mgmt,0,0,.102,.135,.105,true);
    box(mgmt,M.steel,.23,-.03,0,.14,.06,.15);box(mgmt,M.black,.23,-.03,.079,.115,.038,.01);box(mgmt,M.blue,.23,-.03,.087,.09,.014,.012);
    for(let i=0;i<4;i++)box(mgmt,M.gold,.198+i*.021,-.025,.096,.009,.006,.009);
    label(dcscm,'DC-SCM  01',-.12,.009,.275,.4,.07);
    label(dcscm,'J12',.36,.009,.28,.1,.05);
    const ceramic=mat(0x958371,.1,.69);
    for(let i=0;i<240;i++){
      const x=-.47+(i%30)*.031,z=-.185+Math.floor(i/30)*.011;
      const w=i%3?.01:.016,d=i%3?.005:.008;
      box(dcscm,i%4?ceramic:M.chip,x,.014,z,w,.005,d);
      for(const s of [-1,1])box(dcscm,M.steel,x+s*w*.45,.014,z,w*.22,.0055,d*1.05);
    }
    for(let i=0;i<48;i++){
      const x=-.45+(i%16)*.026,z=.11+Math.floor(i/16)*.035;
      box(dcscm,i%2?M.chip:ceramic,x,.017,z,.016,.012,.008);
      for(const s of [-1,1])box(dcscm,M.steel,x+s*.007,.017,z,.004,.012,.009);
    }
    for(let i=0;i<5;i++){
      cyl(dcscm,M.steel,-.46+i*.07,.026,.25,.018,.034);box(dcscm,M.black,-.46+i*.07,.045,.25,.024,.003,.003);
    }
    const die=group('die',root,40,.5,0),dieCap=group('dieCap',die);
    const dieTexture=tex((c)=>{
      c.fillStyle='#242133';c.fillRect(0,0,2048,2048);
      const colors=['#a57f65','#7b7b86','#bda278','#6c8995','#637c75'];
      for(let by=0;by<8;by++)for(let bx=0;bx<8;bx++){
        const x=42+bx*244,y=42+by*244;
        c.fillStyle=colors[(bx+by)%5];c.fillRect(x,y,222,222);
        c.fillStyle='#292733';c.fillRect(x+4,y+4,214,214);
        if((bx+by)%3){
          for(let j=0;j<35;j++)for(let i=0;i<15;i++){
            c.fillStyle=j%2?'#919386':'#747d89';c.fillRect(x+9+i*14,y+9+j*6,10,3);
          }
        }else{
          for(let k=0;k<220;k++){
            const xx=x+8+random()*190,yy=y+8+random()*190;
            c.strokeStyle=colors[k%5];c.lineWidth=1;c.beginPath();c.moveTo(xx,yy);c.lineTo(xx+12,yy);c.lineTo(xx+12,yy+18);c.lineTo(xx+24,yy+18);c.stroke();
          }
        }
        c.strokeStyle='#c8a982';c.lineWidth=1;
        for(let k=0;k<6;k++){c.beginPath();c.moveTo(x-14+k*2,0);c.lineTo(x-14+k*2,2048);c.stroke();c.beginPath();c.moveTo(0,y-14+k*2);c.lineTo(2048,y-14+k*2);c.stroke();}
      }
      for(let i=0;i<90;i++){
        c.fillStyle='#c6ad6f';const p=23+i*22;c.fillRect(p,5,13,19);c.fillRect(p,2024,13,19);c.fillRect(5,p,19,13);c.fillRect(2024,p,19,13);
      }
    });
    const silicon=mat(0x303240,.72,.23),dieSurface=new T.MeshPhysicalMaterial({color:0xffffff,metalness:.75,roughness:.28,map:dieTexture,clearcoat:.6,clearcoatRoughness:.2});
    box(die,silicon,0,-.18,0,4,.36,4);
    // A separate corner tile lifts off to expose routing, vias and dielectric layers.
    function diePatch(p,x,z,w,d) {
      const g=new T.PlaneGeometry(w,d),uv=g.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setXY(i,(x-w/2+2+uv.getX(i)*w)/4,(2-z-d/2+uv.getY(i)*d)/4);
      const o=mesh(p,g,dieSurface,x,.25,z);o.rotation.x=-Math.PI/2;
    }
    diePatch(die,-.6,0,2.8,4);diePatch(die,1.4,-.6,1.2,2.8);diePatch(dieCap,1.4,1.4,1.2,1.2);
    const dielectric=mat(0x586f79,.22,.42);
    for(let layer=0;layer<7;layer++){
      box(die,dielectric,0,.015+layer*.033,0,4,.022,4);
      for(let wire=0;wire<16;wire++){
        if(layer%2)box(die,M.copper,.86+wire*.069,.03+layer*.033,1.4,.025,.009,1.16);
        else box(die,M.copper,1.4,.03+layer*.033,.86+wire*.069,1.16,.009,.025);
      }
      for(let k=0;k<12;k++)cyl(die,M.gold,.9+(k%4)*.29,.045+layer*.033,.9+Math.floor(k/4)*.42,.017,.034);
    }
    const puf=group('puf',die,-.97,.27,.95);
    box(puf,M.black,0,0,0,1.28,.025,1.15);
    const pufMat=mat(0xffffff,.68,.32,{emissive:0x648b77,emissiveIntensity:.25});
    const pufCells=new T.InstancedMesh(new T.BoxGeometry(.065,.012,.065),pufMat,144),pufBase=[];
    for(let i=0;i<144;i++){
      dummy.position.set(-.49+(i%12)*.089,.023,-.44+Math.floor(i/12)*.079);dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);dummy.updateMatrix();pufCells.setMatrixAt(i,dummy.matrix);
      pufBase.push(.25+random()*.6);pufCells.setColorAt(i,new T.Color().setRGB(pufBase[i]*.9,pufBase[i],pufBase[i]*.77));
    }
    puf.add(pufCells);label(puf,'PUF',0,.035,.68,.65,.19);
    const crypto=group('crypto',die,-.9,.27,-.8);
    box(crypto,M.black,0,0,0,1.3,.014,1.1);
    for(let row=0;row<9;row++)for(let col=0;col<12;col++)box(crypto,col%3?M.copper:M.gold,-.55+col*.1,.02,-.45+row*.11,.07,.008,.06);
    label(crypto,'CRYPTO',0,.027,.7,.9,.18);
    const qc=group('qc',root,-40,0,0);
    const goldPlate=new T.MeshPhysicalMaterial({color:0xcda960,metalness:1,roughness:.27,clearcoat:.16});
    for(let level=0;level<5;level++){
      const y=11.2-level*2.05,r=3.5-level*.48;
      cyl(qc,goldPlate,0,y,0,r,.16);
      const rim=mesh(qc,new T.TorusGeometry(r-.05,.065,8,64),goldPlate,0,y,0);rim.rotation.x=Math.PI/2;
      for(let k=0;k<12;k++){
        const a=k*Math.PI/6,x=Math.cos(a)*(r-.22),z=Math.sin(a)*(r-.22);
        screw(qc,x,y+.09,z,.055);
        cyl(qc,M.steel,x,y+.16,z,.065,.12);
      }
      if(level<4)for(let k=0;k<4;k++){
        const a=k*Math.PI/2+Math.PI/4,rr=r-.7;
        cyl(qc,M.steel,Math.cos(a)*rr,y-1.02,Math.sin(a)*rr,.055,1.9);
        for(const yy of [y-.2,y-1.86])cyl(qc,goldPlate,Math.cos(a)*rr,yy,Math.sin(a)*rr,.12,.12);
      }
      for(let k=0;k<12;k++){
        const a=k*Math.PI/6,rr=r*.65;
        cyl(qc,goldPlate,Math.cos(a)*rr,y-.3,Math.sin(a)*rr,.08,.36);
      }
    }
    const coax=[];
    for(let wire=0;wire<32;wire++){
      const a=wire/32*Math.PI*2,points=[];
      for(let level=0;level<5;level++){
        const y=11.25-level*2.05,r=2.9-level*.48;
        points.push(V(Math.cos(a)*r,y,Math.sin(a)*r));
        if(level<4)points.push(V(Math.cos(a+.1)*(r+.17),y-1.1,Math.sin(a+.1)*(r+.17)));
      }
      points.push(V(Math.cos(a)*.42,1.5,Math.sin(a)*.42));
      coax.push(new T.TubeGeometry(new T.CatmullRomCurve3(points),96,.022,6,false));
    }
    mesh(qc,T.BufferGeometryUtils.mergeBufferGeometries(coax),M.copper);
    cyl(qc,goldPlate,0,1.35,0,.72,.18);box(qc,M.copper,0,1.18,0,.78,.12,.78);
    box(qc,M.black,0,1.1,0,.37,.045,.37);box(qc,M.gold,0,1.07,0,.2,.015,.2);
    for(const x of [-4.1,4.1]){box(qc,M.paint,x,6,0,.2,12,.25);box(qc,M.paint,x,.1,0,1,.2,5);}
    box(qc,M.steel,0,12.2,0,8.4,.25,.35);
    const lattice=group('lattice',root,-32,5,0),latticeMat=mat(0x77d6cc,.35,.35,{emissive:0x3d8c83,emissiveIntensity:.5});
    const lines=[];
    for(let x=0;x<9;x++)for(let y=0;y<9;y++)for(let z=0;z<9;z++){
      const p=V((x-4)*.42,(y-4)*.42,(z-4)*.42);instance(lattice,sphere,latticeMat,p.toArray(),[.036,.036,.036]);
      for(let axis=0;axis<3;axis++)if([x,y,z][axis]<8){const n=p.clone();n.setComponent(axis,n.getComponent(axis)+.42);lines.push(...p.toArray(),...n.toArray());}
    }
    const lineGeo=new T.BufferGeometry();lineGeo.setAttribute('position',new T.Float32BufferAttribute(lines,3));
    lattice.add(new T.LineSegments(lineGeo,new T.LineBasicMaterial({color:0x386960,transparent:true,opacity:.42})));
    const hashTree=group('hashTree',root,-32,1,3),branches=[];
    for(let depth=0;depth<4;depth++)for(let k=0;k<2**depth;k++){
      const x=(k-(2**depth-1)/2)*3/(2**depth),y=2.6-depth*.65;
      dot(hashTree,x,y,0,.07,latticeMat);
      if(depth){const px=(Math.floor(k/2)-(2**(depth-1)-1)/2)*3/(2**(depth-1));branches.push(x,y,0,px,y+.65,0);}
    }
    const treeGeo=new T.BufferGeometry();treeGeo.setAttribute('position',new T.Float32BufferAttribute(branches,3));hashTree.add(new T.LineSegments(treeGeo,new T.LineBasicMaterial({color:0xb9a776})));
    const brushed=tex((c)=>{
      c.fillStyle='#aaa';c.fillRect(0,0,2048,2048);
      for(let i=0;i<8500;i++){const y=random()*2048;c.strokeStyle='rgba(255,255,255,'+(.02+random()*.08)+')';c.lineWidth=.5+random();c.beginPath();c.moveTo(random()*2048,y);c.lineTo(random()*2048,y);c.stroke();}
      for(let i=0;i<10000;i++){const v=110+Math.floor(random()*70);c.fillStyle='rgb('+v+','+v+','+v+')';c.fillRect(random()*2048,random()*2048,1,1);}
    });brushed.encoding=T.LinearEncoding;
    [M.steel,M.aluminum].forEach(m=>{m.roughnessMap=brushed;m.needsUpdate=true;});
    const laptop=group('laptop',nodes.dc,1,2.8,17.5);
    // A plain service cart supports the laptop in the cold aisle.
    box(nodes.dc,M.paint,1,2.67,17.5,4.8,.12,3);
    for(const x of [-.7,2.7])for(const z of [16.3,18.7]){cyl(nodes.dc,M.steel,x,1.35,z,.04,2.6);cyl(nodes.dc,M.black,x,.18,z,.13,.12,[Math.PI/2,0,0]);}
    box(laptop,M.aluminum,0,0,0,3.1,.12,2.12);box(laptop,M.black,0,.066,-.1,2.85,.015,1.65);
    for(let row=0;row<5;row++)for(let col=0;col<14;col++)box(laptop,M.paint,-1.3+col*.2,.082,-.75+row*.2,.17,.016,.16);
    box(laptop,M.paint,0,.084,.63,.9,.012,.39);
    const lid=group('',laptop,0,.1,-1);lid.rotation.x=-.17;
    box(lid,M.aluminum,0,.97,0,3.1,1.94,.09);box(lid,M.black,0,.99,.05,2.97,1.8,.015);
    const laptopScreen=mesh(lid,new T.PlaneGeometry(2.8,1.61),screenMat,0,1,.061);dot(lid,0,1.88,.059,.018,M.black);
    const phone=group('phone',nodes.dc,3,2.78,17.6);phone.rotation.x=-Math.PI/2;phone.rotation.z=-.03;
    box(phone,M.steel,0,0,0,.73,1.49,.075);box(phone,M.black,0,0,.041,.69,1.45,.025);
    mesh(phone,new T.PlaneGeometry(.64,1.28),screenMat,0,0,.056);box(phone,M.black,0,.63,.062,.2,.045,.01);
    const holoTexture=tex((c)=>{
      c.fillStyle='#06161e';c.fillRect(0,0,2048,2048);
      for(let half=0;half<2;half++){
        const x=half*1024;c.strokeStyle='#507e8c';c.lineWidth=3;c.strokeRect(x+35,35,954,1978);
        c.fillStyle='#9bdfcf';c.font='32px monospace';c.fillText(half?'MAIL / INBOX':'IDENTITY / ACCESS',x+85,130);
        c.fillStyle='#e2f2ef';c.font='bold 72px sans-serif';c.fillText(half?'Action required':'Sign in',x+85,330);
        c.font='32px sans-serif';c.fillStyle='#8da9af';c.fillText(half?'Security notification':'Your workspace, secured',x+85,415);
        const rows=half?['From: support@access.example','Subject: Account verification','Your session will expire.','Please verify your account.']:['Email address','user@example.com','Password','••••••••••••'];
        rows.forEach((s,i)=>{c.fillStyle=i%2?'#d3e3e5':'#78969d';c.font='30px monospace';c.fillText(s,x+85,650+i*140);});
        c.fillStyle=half?'#ad783e':'#376f63';c.fillRect(x+85,1330,850,140);c.fillStyle='#eff5ef';c.font='38px sans-serif';c.fillText(half?'Verify account':'Continue',x+150,1418);
        c.fillStyle='#68838d';c.font='28px monospace';c.fillText(half?'EXTERNAL MESSAGE':'MULTI-FACTOR ENABLED',x+85,1790);
      }
    });
    const holo=group('holo',nodes.dc);nodes.holo=holo;
    const holoMaterials=[];
    for(let i=0;i<2;i++){
      const p=group('',holo,i?4.5:-1.5,5.7,17.4);p.name=i?'mail':'login';holo[i?'mail':'login']=p;
      const g=new T.PlaneGeometry(2.35,3.5),uv=g.attributes.uv;
      for(let k=0;k<uv.count;k++)uv.setX(k,(uv.getX(k)+i)/2);
      const material=mat(0xffffff,.1,.38,{map:holoTexture,emissive:0x6b9b9d,emissiveMap:holoTexture,emissiveIntensity:.8,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false});
      mesh(p,g,material);holoMaterials.push(material);p.rotation.y=i?-.18:.18;
    }
    flush();
    function refreshAnchors() {
      root.updateMatrixWorld(true);
      ['fw','tor','srvOpen','board','gpuTray','dcscm','bmc','rot','flash','tpm','puf','qc','lattice','laptop'].forEach(k=>{
        const n=Array.isArray(nodes[k])?nodes[k][0]:nodes[k];if(n){if(!anchors[k])anchors[k]=V();n.getWorldPosition(anchors[k]);}
      });
    }
    const state={srvOut:0,lidOff:0,gpuOut:0,dieCut:0,holo:0};
    const paths={attack:new T.CatmullRomCurve3([V(0,3,23),V(0,6,13),V(0,14,5)])};
    function set(next={}) {
      Object.keys(state).forEach(k=>{if(Number.isFinite(next[k]))state[k]=T.MathUtils.clamp(next[k],0,1);});
      srvTray.position.z=state.srvOut*8.7;
      srvLid.position.set(-state.lidOff*6,.43+state.lidOff*12,-state.lidOff*8);srvLid.rotation.z=-state.lidOff*.12;
      gpuTray.position.z=state.gpuOut*9.8;
      dieCap.position.set(state.dieCut*.4,state.dieCut*1.2,state.dieCut*.5);dieCap.rotation.z=-state.dieCut*.12;
      holo.visible=state.holo>0;holoMaterials.forEach(m=>m.opacity=state.holo*.82);
      refreshAnchors();
      if(anchors.fw && anchors.rot) {
        paths.attack.points=[V(0,3,23),V(0,6,12),anchors.fw.clone().add(V(0,0,.3)),anchors.srvOpen.clone().add(V(0,.2,5)),anchors.board.clone().add(V(0,.3,1.8)),anchors.bmc.clone().add(V(0,.05,0)),anchors.rot.clone().add(V(0,.025,0))];
        paths.attack.needsUpdate=true;
      }
    }
    function update(t=0) {
      M.led.emissiveIntensity=1.5+.45*Math.sin(t*5.3);
      fans.forEach((f,i)=>{for(let j=0;j<7;j++){
        const a=t*(18+i*.4)+j*Math.PI*2/7;
        dummy.position.set(f.x+Math.cos(a)*.095,f.y+Math.sin(a)*.095,f.z);dummy.scale.set(1,1,1);dummy.rotation.set(.35,0,a+.55);dummy.updateMatrix();fanBlades.setMatrixAt(i*7+j,dummy.matrix);
      }});fanBlades.instanceMatrix.needsUpdate=true;
      for(let i=0;i<144;i++){const b=pufBase[i]*(1+.045*Math.sin(t*2.4+i*2.17));pufCells.setColorAt(i,new T.Color().setRGB(b*.9,b,b*.77));}pufCells.instanceColor.needsUpdate=true;
      holoMaterials.forEach((m,i)=>m.opacity=state.holo*(.79+.025*Math.sin(t*3+i)));
    }
    set();update(0);
    return {root,nodes,anchors,paths,set,update,userData:{textures,units:'1 = 100 mm'}};
  }
})();
