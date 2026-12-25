import{r as ge,j as pe}from"./index-DK3PNDva.js";function $e(_){if(_.length===0)return 0;let f=0;for(let d=0;d<_.length;d++)f=(f<<5)-f+_.charCodeAt(d),f|=0;return f}class et{constructor(f,d,h){this.programs={},this.activeProgram=null,this.uniforms={},this.api=f,this.vertexShader=d,this.fragmentShaderSource=h}setKeywords(f){let d=0;for(let y=0;y<f.length;y++)d+=$e(f[y]);let h=this.programs[d];if(h==null){const y=this.api.compileShader(this.api.gl.FRAGMENT_SHADER,this.fragmentShaderSource,f);if(!y)throw new Error("Failed to compile fragment shader");h=this.api.createProgram(this.vertexShader,y),this.programs[d]=h}h!==this.activeProgram&&(this.uniforms=this.api.getUniforms(h),this.activeProgram=h)}bind(){this.api.gl.useProgram(this.activeProgram)}}class A{constructor(f,d,h){this.uniforms={},this.gl=f.gl,this.program=f.createProgram(d,h),this.uniforms=f.getUniforms(this.program)}bind(){this.gl.useProgram(this.program)}}function rt({SIM_RESOLUTION:_=128,DYE_RESOLUTION:f=1440,CAPTURE_RESOLUTION:d=512,DENSITY_DISSIPATION:h=2.08,VELOCITY_DISSIPATION:y=1.19,PRESSURE:q=.1,PRESSURE_ITERATIONS:J=20,CURL:Q=3,SPLAT_RADIUS:Z=.217,SPLAT_FORCE:$=9e3,SHADING:ee=!0,COLOR_UPDATE_SPEED:te=10,BACK_COLOR:Te={r:.5,g:0,b:0},TRANSPARENT:Ee=!0}){const re=ge.useRef(null);return ge.useEffect(()=>{const s=re.current;if(!s)return;const m={SIM_RESOLUTION:_,DYE_RESOLUTION:f,DENSITY_DISSIPATION:h,VELOCITY_DISSIPATION:y,PRESSURE:q,PRESSURE_ITERATIONS:J,CURL:Q,SPLAT_RADIUS:Z,SPLAT_FORCE:$,SHADING:ee,COLOR_UPDATE_SPEED:te},B=[{id:-1,texcoordX:0,texcoordY:0,prevTexcoordX:0,prevTexcoordY:0,deltaX:0,deltaY:0,down:!1,moved:!1,color:{r:0,g:0,b:0}}],{gl:t,ext:w}=Re(s);w.supportLinearFiltering||(m.DYE_RESOLUTION=256,m.SHADING=!1);function Re(e){const r={alpha:!0,depth:!1,stencil:!1,antialias:!1,preserveDrawingBuffer:!1};let i=e.getContext("webgl2",r);const o=!!i;if(o||(i=e.getContext("webgl",r)||e.getContext("experimental-webgl",r)),!i)throw new Error("WebGL not supported");let n,a;o?(i.getExtension("EXT_color_buffer_float"),a=i.getExtension("OES_texture_float_linear")):(n=i.getExtension("OES_texture_half_float"),a=i.getExtension("OES_texture_half_float_linear")),i.clearColor(0,0,0,1);const c=o?i.HALF_FLOAT:n&&n.HALF_FLOAT_OES;if(!c)throw new Error("Half float texture type not supported");let v,l,F;if(o){const p=i;v=b(i,p.RGBA16F,i.RGBA,c),l=b(i,p.RG16F,p.RG,c),F=b(i,p.R16F,p.RED,c)}else v=b(i,i.RGBA,i.RGBA,c),l=b(i,i.RGBA,i.RGBA,c),F=b(i,i.RGBA,i.RGBA,c);return{gl:i,ext:{formatRGBA:v,formatRG:l,formatR:F,halfFloatTexType:c,supportLinearFiltering:a}}}function b(e,r,i,o){if(!De(e,r,i,o)){const n=e;switch(r){case n.R16F:return b(e,n.RG16F,n.RG,o);case n.RG16F:return b(e,n.RGBA16F,e.RGBA,o);default:return null}}return{internalFormat:r,format:i}}function De(e,r,i,o){const n=e.createTexture();e.bindTexture(e.TEXTURE_2D,n),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,r,4,4,0,i,o,null);const a=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,a),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,n,0),e.checkFramebufferStatus(e.FRAMEBUFFER)===e.FRAMEBUFFER_COMPLETE}function Se(e,r){const i=t.createProgram();return t.attachShader(i,e),t.attachShader(i,r),t.linkProgram(i),t.getProgramParameter(i,t.LINK_STATUS)||console.trace(t.getProgramInfoLog(i)),i}function ye(e){const r={},i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let o=0;o<i;o++){const n=t.getActiveUniform(e,o).name;r[n]=t.getUniformLocation(e,n)}return r}function T(e,r,i){r=we(r,i);const o=t.createShader(e);if(!o)throw new Error("Failed to create shader");return t.shaderSource(o,r),t.compileShader(o),t.getShaderParameter(o,t.COMPILE_STATUS)||console.trace(t.getShaderInfoLog(o)),o}function we(e,r){if(!r)return e;let i="";return r.forEach(o=>{i+="#define "+o+`
`}),i+e}const R=T(t.VERTEX_SHADER,`
        precision highp float;
        attribute vec2 aPosition;
        varying vec2 vUv;
        varying vec2 vL;
        varying vec2 vR;
        varying vec2 vT;
        varying vec2 vB;
        uniform vec2 texelSize;

        void main () {
            vUv = aPosition * 0.5 + 0.5;
            vL = vUv - vec2(texelSize.x, 0.0);
            vR = vUv + vec2(texelSize.x, 0.0);
            vT = vUv + vec2(0.0, texelSize.y);
            vB = vUv - vec2(0.0, texelSize.y);
            gl_Position = vec4(aPosition, 0.0, 1.0);
        }
      `),Fe=T(t.FRAGMENT_SHADER,`
        precision mediump float;
        precision mediump sampler2D;
        varying highp vec2 vUv;
        uniform sampler2D uTexture;

        void main () {
            gl_FragColor = texture2D(uTexture, vUv);
        }
      `),Ae=T(t.FRAGMENT_SHADER,`
        precision mediump float;
        precision mediump sampler2D;
        varying highp vec2 vUv;
        uniform sampler2D uTexture;
        uniform float value;

        void main () {
            gl_FragColor = value * texture2D(uTexture, vUv);
        }
     `),_e=`
      precision highp float;
      precision highp sampler2D;
      varying vec2 vUv;
      varying vec2 vL;
      varying vec2 vR;
      varying vec2 vT;
      varying vec2 vB;
      uniform sampler2D uTexture;
      uniform sampler2D uDithering;
      uniform vec2 ditherScale;
      uniform vec2 texelSize;

      vec3 linearToGamma (vec3 color) {
          color = max(color, vec3(0));
          return max(1.055 * pow(color, vec3(0.416666667)) - 0.055, vec3(0));
      }

      void main () {
          vec3 c = texture2D(uTexture, vUv).rgb;
          #ifdef SHADING
              vec3 lc = texture2D(uTexture, vL).rgb;
              vec3 rc = texture2D(uTexture, vR).rgb;
              vec3 tc = texture2D(uTexture, vT).rgb;
              vec3 bc = texture2D(uTexture, vB).rgb;

              float dx = length(rc) - length(lc);
              float dy = length(tc) - length(bc);

              vec3 n = normalize(vec3(dx, dy, length(texelSize)));
              vec3 l = vec3(0.0, 0.0, 1.0);

              float diffuse = clamp(dot(n, l) + 0.7, 0.7, 1.0);
              c *= diffuse;
          #endif

          float a = max(c.r, max(c.g, c.b));
          gl_FragColor = vec4(c, a);
      }
    `,be=T(t.FRAGMENT_SHADER,`
        precision highp float;
        precision highp sampler2D;
        varying vec2 vUv;
        uniform sampler2D uTarget;
        uniform float aspectRatio;
        uniform vec3 color;
        uniform vec2 point;
        uniform float radius;

        void main () {
            vec2 p = vUv - point.xy;
            p.x *= aspectRatio;
            vec3 splat = exp(-dot(p, p) / radius) * color;
            vec3 base = texture2D(uTarget, vUv).xyz;
            gl_FragColor = vec4(base + splat, 1.0);
        }
      `),Ue=T(t.FRAGMENT_SHADER,`
        precision highp float;
        precision highp sampler2D;
        varying vec2 vUv;
        uniform sampler2D uVelocity;
        uniform sampler2D uSource;
        uniform vec2 texelSize;
        uniform vec2 dyeTexelSize;
        uniform float dt;
        uniform float dissipation;

        vec4 bilerp (sampler2D sam, vec2 uv, vec2 tsize) {
            vec2 st = uv / tsize - 0.5;
            vec2 iuv = floor(st);
            vec2 fuv = fract(st);

            vec4 a = texture2D(sam, (iuv + vec2(0.5, 0.5)) * tsize);
            vec4 b = texture2D(sam, (iuv + vec2(1.5, 0.5)) * tsize);
            vec4 c = texture2D(sam, (iuv + vec2(0.5, 1.5)) * tsize);
            vec4 d = texture2D(sam, (iuv + vec2(1.5, 1.5)) * tsize);

            return mix(mix(a, b, fuv.x), mix(c, d, fuv.x), fuv.y);
        }

        void main () {
            #ifdef MANUAL_FILTERING
                vec2 coord = vUv - dt * bilerp(uVelocity, vUv, texelSize).xy * texelSize;
                vec4 result = bilerp(uSource, coord, dyeTexelSize);
            #else
                vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
                vec4 result = texture2D(uSource, coord);
            #endif
            float decay = 1.0 + dissipation * dt;
            gl_FragColor = result / decay;
        }
      `,w.supportLinearFiltering?void 0:["MANUAL_FILTERING"]),Le=T(t.FRAGMENT_SHADER,`
        precision mediump float;
        precision mediump sampler2D;
        varying highp vec2 vUv;
        varying highp vec2 vL;
        varying highp vec2 vR;
        varying highp vec2 vT;
        varying highp vec2 vB;
        uniform sampler2D uVelocity;

        void main () {
            float L = texture2D(uVelocity, vL).x;
            float R = texture2D(uVelocity, vR).x;
            float T = texture2D(uVelocity, vT).y;
            float B = texture2D(uVelocity, vB).y;

            vec2 C = texture2D(uVelocity, vUv).xy;
            if (vL.x < 0.0) { L = -C.x; }
            if (vR.x > 1.0) { R = -C.x; }
            if (vT.y > 1.0) { T = -C.y; }
            if (vB.y < 0.0) { B = -C.y; }

            float div = 0.5 * (R - L + T - B);
            gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
        }
      `),Be=T(t.FRAGMENT_SHADER,`
        precision mediump float;
        precision mediump sampler2D;
        varying highp vec2 vUv;
        varying highp vec2 vL;
        varying highp vec2 vR;
        varying highp vec2 vT;
        varying highp vec2 vB;
        uniform sampler2D uVelocity;

        void main () {
            float L = texture2D(uVelocity, vL).y;
            float R = texture2D(uVelocity, vR).y;
            float T = texture2D(uVelocity, vT).x;
            float B = texture2D(uVelocity, vB).x;
            float vorticity = R - L - T + B;
            gl_FragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
        }
      `),Pe=T(t.FRAGMENT_SHADER,`
        precision highp float;
        precision highp sampler2D;
        varying vec2 vUv;
        varying vec2 vL;
        varying vec2 vR;
        varying vec2 vT;
        varying vec2 vB;
        uniform sampler2D uVelocity;
        uniform sampler2D uCurl;
        uniform float curl;
        uniform float dt;

        void main () {
            float L = texture2D(uCurl, vL).x;
            float R = texture2D(uCurl, vR).x;
            float T = texture2D(uCurl, vT).x;
            float B = texture2D(uCurl, vB).x;
            float C = texture2D(uCurl, vUv).x;

            vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
            force /= length(force) + 0.0001;
            force *= curl * C;
            force.y *= -1.0;

            vec2 velocity = texture2D(uVelocity, vUv).xy;
            velocity += force * dt;
            velocity = min(max(velocity, -1000.0), 1000.0);
            gl_FragColor = vec4(velocity, 0.0, 1.0);
        }
      `),Xe=T(t.FRAGMENT_SHADER,`
        precision mediump float;
        precision mediump sampler2D;
        varying highp vec2 vUv;
        varying highp vec2 vL;
        varying highp vec2 vR;
        varying highp vec2 vT;
        varying highp vec2 vB;
        uniform sampler2D uPressure;
        uniform sampler2D uDivergence;

        void main () {
            float L = texture2D(uPressure, vL).x;
            float R = texture2D(uPressure, vR).x;
            float T = texture2D(uPressure, vT).x;
            float B = texture2D(uPressure, vB).x;
            float C = texture2D(uPressure, vUv).x;
            float divergence = texture2D(uDivergence, vUv).x;
            float pressure = (L + R + B + T - divergence) * 0.25;
            gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
        }
      `),ze=T(t.FRAGMENT_SHADER,`
        precision mediump float;
        precision mediump sampler2D;
        varying highp vec2 vUv;
        varying highp vec2 vL;
        varying highp vec2 vR;
        varying highp vec2 vT;
        varying highp vec2 vB;
        uniform sampler2D uPressure;
        uniform sampler2D uVelocity;

        void main () {
            float L = texture2D(uPressure, vL).x;
            float R = texture2D(uPressure, vR).x;
            float T = texture2D(uPressure, vT).x;
            float B = texture2D(uPressure, vB).x;
            vec2 velocity = texture2D(uVelocity, vUv).xy;
            velocity.xy -= vec2(R - L, T - B);
            gl_FragColor = vec4(velocity, 0.0, 1.0);
        }
      `),g=(t.bindBuffer(t.ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,-1,1,1,1,1,-1]),t.STATIC_DRAW),t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ELEMENT_ARRAY_BUFFER,new Uint16Array([0,1,2,0,2,3]),t.STATIC_DRAW),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0),t.enableVertexAttribArray(0),(e,r=!1)=>{e==null?(t.viewport(0,0,t.drawingBufferWidth,t.drawingBufferHeight),t.bindFramebuffer(t.FRAMEBUFFER,null)):(t.viewport(0,0,e.width,e.height),t.bindFramebuffer(t.FRAMEBUFFER,e.fbo)),r&&(t.clearColor(0,0,0,1),t.clear(t.COLOR_BUFFER_BIT)),t.drawElements(t.TRIANGLES,6,t.UNSIGNED_SHORT,0)});let x,u,O,V,U;const D={gl:t,compileShader:T,createProgram:Se,getUniforms:ye},ie=new A(D,R,Fe),H=new A(D,R,Ae),L=new A(D,R,be),E=new A(D,R,Ue),W=new A(D,R,Le),k=new A(D,R,Be),P=new A(D,R,Pe),C=new A(D,R,Xe),M=new A(D,R,ze),G=new et(D,R,_e);function oe(){const e=le(m.SIM_RESOLUTION),r=le(m.DYE_RESOLUTION),i=w.halfFloatTexType,o=w.formatRGBA,n=w.formatRG,a=w.formatR;if(!o||!n||!a)throw new Error("Required texture formats not supported");const c=w.supportLinearFiltering?t.LINEAR:t.NEAREST;t.disable(t.BLEND),x?x=ne(x,r.width,r.height,o.internalFormat,o.format,i,c):x=K(r.width,r.height,o.internalFormat,o.format,i,c),u?u=ne(u,e.width,e.height,n.internalFormat,n.format,i,c):u=K(e.width,e.height,n.internalFormat,n.format,i,c),O=X(e.width,e.height,a.internalFormat,a.format,i,t.NEAREST),V=X(e.width,e.height,a.internalFormat,a.format,i,t.NEAREST),U=K(e.width,e.height,a.internalFormat,a.format,i,t.NEAREST)}function X(e,r,i,o,n,a){t.activeTexture(t.TEXTURE0);const c=t.createTexture();t.bindTexture(t.TEXTURE_2D,c),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,a),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,a),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.texImage2D(t.TEXTURE_2D,0,i,e,r,0,o,n,null);const v=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,v),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,c,0),t.viewport(0,0,e,r),t.clear(t.COLOR_BUFFER_BIT);const l=1/e,F=1/r;return{texture:c,fbo:v,width:e,height:r,texelSizeX:l,texelSizeY:F,attach(p){return t.activeTexture(t.TEXTURE0+p),t.bindTexture(t.TEXTURE_2D,c),p}}}function K(e,r,i,o,n,a){let c=X(e,r,i,o,n,a),v=X(e,r,i,o,n,a);return{width:e,height:r,texelSizeX:c.texelSizeX,texelSizeY:c.texelSizeY,get read(){return c},set read(l){c=l},get write(){return v},set write(l){v=l},swap(){const l=c;c=v,v=l}}}function Ce(e,r,i,o,n,a,c){const v=X(r,i,o,n,a,c);return ie.bind(),t.uniform1i(ie.uniforms.uTexture,e.attach(0)),g(v),v}function ne(e,r,i,o,n,a,c){return e.width===r&&e.height===i||(e.read=Ce(e.read,r,i,o,n,a,c),e.write=X(r,i,o,n,a,c),e.width=r,e.height=i,e.texelSizeX=1/r,e.texelSizeY=1/i),e}function Me(){const e=[];m.SHADING&&e.push("SHADING"),G.setKeywords(e)}Me(),oe();let ae=Date.now(),N=0;function ce(){const e=Ge();Ne()&&oe(),Ye(e),Ie(),Oe(e),Ve(null),z&&(I=requestAnimationFrame(ce))}function Ge(){const e=Date.now();let r=(e-ae)/1e3;return r=Math.min(r,.016666),ae=e,r}function Ne(){if(!s)return!1;const e=S(s.clientWidth),r=S(s.clientHeight);return s.width!==e||s.height!==r?(s.width=e,s.height=r,!0):!1}function Ye(e){N+=e*m.COLOR_UPDATE_SPEED,N>=1&&(N=Ze(N,0,1),B.forEach(r=>{r.color=j()}))}function Ie(){B.forEach(e=>{e.moved&&(e.moved=!1,We(e))})}function Oe(e){t.disable(t.BLEND),k.bind(),t.uniform2f(k.uniforms.texelSize,u.texelSizeX,u.texelSizeY),t.uniform1i(k.uniforms.uVelocity,u.read.attach(0)),g(V),P.bind(),t.uniform2f(P.uniforms.texelSize,u.texelSizeX,u.texelSizeY),t.uniform1i(P.uniforms.uVelocity,u.read.attach(0)),t.uniform1i(P.uniforms.uCurl,V.attach(1)),t.uniform1f(P.uniforms.curl,m.CURL),t.uniform1f(P.uniforms.dt,e),g(u.write),u.swap(),W.bind(),t.uniform2f(W.uniforms.texelSize,u.texelSizeX,u.texelSizeY),t.uniform1i(W.uniforms.uVelocity,u.read.attach(0)),g(O),H.bind(),t.uniform1i(H.uniforms.uTexture,U.read.attach(0)),t.uniform1f(H.uniforms.value,m.PRESSURE),g(U.write),U.swap(),C.bind(),t.uniform2f(C.uniforms.texelSize,u.texelSizeX,u.texelSizeY),t.uniform1i(C.uniforms.uDivergence,O.attach(0));for(let i=0;i<m.PRESSURE_ITERATIONS;i++)t.uniform1i(C.uniforms.uPressure,U.read.attach(1)),g(U.write),U.swap();M.bind(),t.uniform2f(M.uniforms.texelSize,u.texelSizeX,u.texelSizeY),t.uniform1i(M.uniforms.uPressure,U.read.attach(0)),t.uniform1i(M.uniforms.uVelocity,u.read.attach(1)),g(u.write),u.swap(),E.bind(),t.uniform2f(E.uniforms.texelSize,u.texelSizeX,u.texelSizeY),w.supportLinearFiltering||t.uniform2f(E.uniforms.dyeTexelSize,u.texelSizeX,u.texelSizeY);const r=u.read.attach(0);t.uniform1i(E.uniforms.uVelocity,r),t.uniform1i(E.uniforms.uSource,r),t.uniform1f(E.uniforms.dt,e),t.uniform1f(E.uniforms.dissipation,m.VELOCITY_DISSIPATION),g(u.write),u.swap(),w.supportLinearFiltering||t.uniform2f(E.uniforms.dyeTexelSize,x.texelSizeX,x.texelSizeY),t.uniform1i(E.uniforms.uVelocity,u.read.attach(0)),t.uniform1i(E.uniforms.uSource,x.read.attach(1)),t.uniform1f(E.uniforms.dissipation,m.DENSITY_DISSIPATION),g(x.write),x.swap()}function Ve(e){t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA),t.enable(t.BLEND),He(e)}function He(e){const r=t.drawingBufferWidth,i=t.drawingBufferHeight;G.bind(),m.SHADING&&t.uniform2f(G.uniforms.texelSize,1/r,1/i),t.uniform1i(G.uniforms.uTexture,x.read.attach(0)),g(e)}function We(e){const r=e.deltaX*m.SPLAT_FORCE,i=e.deltaY*m.SPLAT_FORCE;ue(e.texcoordX,e.texcoordY,r,i,e.color)}function ke(e){const r=j();r.r*=10,r.g*=10,r.b*=10;const i=10*(Math.random()-.5),o=30*(Math.random()-.5);ue(e.texcoordX,e.texcoordY,i,o,r)}function ue(e,r,i,o,n){L.bind(),t.uniform1i(L.uniforms.uTarget,u.read.attach(0)),t.uniform1f(L.uniforms.aspectRatio,s.width/s.height),t.uniform2f(L.uniforms.point,e,r),t.uniform3f(L.uniforms.color,i,o,0),t.uniform1f(L.uniforms.radius,Ke(m.SPLAT_RADIUS/100)),g(u.write),u.swap(),t.uniform1i(L.uniforms.uTarget,x.read.attach(0)),t.uniform3f(L.uniforms.color,n.r,n.g,n.b),g(x.write),x.swap()}function Ke(e){const r=s.width/s.height;return r>1&&(e*=r),e}function se(e,r,i,o){e.id=r,e.down=!0,e.moved=!1,e.texcoordX=i/s.width,e.texcoordY=1-o/s.height,e.prevTexcoordX=e.texcoordX,e.prevTexcoordY=e.texcoordY,e.deltaX=0,e.deltaY=0,e.color=j()}function fe(e,r,i,o){e.prevTexcoordX=e.texcoordX,e.prevTexcoordY=e.texcoordY,e.texcoordX=r/s.width,e.texcoordY=1-i/s.height,e.deltaX=qe(e.texcoordX-e.prevTexcoordX),e.deltaY=Je(e.texcoordY-e.prevTexcoordY),e.moved=Math.abs(e.deltaX)>0||Math.abs(e.deltaY)>0,e.color=o}function je(e){e.down=!1,e.moved=!1}function qe(e){const r=s.width/s.height;return r<1&&(e*=r),e}function Je(e){const r=s.width/s.height;return r>1&&(e/=r),e}function j(){const e=Math.random(),r=.85,i=.1+Math.random()*.2;return Qe(e,r,i)}function Qe(e,r,i){let o,n,a;const c=Math.floor(e*6),v=e*6-c,l=i*(1-r),F=i*(1-v*r),p=i*(1-(1-v)*r);switch(c%6){case 0:o=i,n=p,a=l;break;case 1:o=F,n=i,a=l;break;case 2:o=l,n=i,a=p;break;case 3:o=l,n=F,a=i;break;case 4:o=p,n=l,a=i;break;case 5:o=i,n=l,a=F;break;default:o=0,n=0,a=0;break}return{r:o,g:n,b:a}}function Ze(e,r,i){const o=i-r;return(e-r)%o+r}function le(e){let r=t.drawingBufferWidth/t.drawingBufferHeight;r<1&&(r=1/r);const i=Math.round(e),o=Math.round(e*r);return t.drawingBufferWidth>t.drawingBufferHeight?{width:o,height:i}:{width:i,height:o}}function S(e){const r=window.devicePixelRatio||1;return Math.floor(e*r)}const ve=e=>{const r=B[0],i=S(e.clientX),o=S(e.clientY);se(r,-1,i,o),ke(r)},me=e=>{const r=B[0],i=S(e.clientX),o=S(e.clientY),n=r.color;fe(r,i,o,n)},de=e=>{const r=e.targetTouches,i=B[0];for(let o=0;o<r.length;o++){const n=S(r[o].clientX),a=S(r[o].clientY);se(i,r[o].identifier,n,a)}},he=e=>{const r=e.targetTouches,i=B[0];for(let o=0;o<r.length;o++){const n=S(r[o].clientX),a=S(r[o].clientY);fe(i,n,a,i.color)}},Y=()=>{const e=B[0];je(e),z||xe()};let I,z=!1;function xe(){z||(z=!0,I=requestAnimationFrame(ce))}return xe(),window.addEventListener("mousedown",ve),window.addEventListener("mousemove",me),window.addEventListener("touchstart",de),window.addEventListener("touchmove",he,{passive:!1}),window.addEventListener("touchend",Y),window.addEventListener("touchcancel",Y),()=>{z=!1,I&&cancelAnimationFrame(I),window.removeEventListener("mousedown",ve),window.removeEventListener("mousemove",me),window.removeEventListener("touchstart",de),window.removeEventListener("touchmove",he),window.removeEventListener("touchend",Y),window.removeEventListener("touchcancel",Y)}},[_,f,d,h,y,q,J,Q,Z,$,ee,te,Te,Ee]),pe.jsx("div",{className:"fixed inset-0 z-[1100] pointer-events-none","aria-hidden":"true",children:pe.jsx("canvas",{ref:re,className:"w-full h-full",style:{willChange:"contents"}})})}export{rt as SplashCursor};
