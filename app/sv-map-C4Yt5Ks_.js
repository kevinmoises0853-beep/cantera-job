import{I as qa,F as ln,a as uo,b as Bt,W as ja,B as So,S as fa,V as se,c as He,d as Ln,U as da,e as Ht,f as Pn,M as ae,g as Hn,L as Va,h as Mo,i as et,j as Eo,k as pa,l as Ve,m as Za,P as Xa,n as Wt,o as ma,p as cn,A as Qa,q as Ya,r as ha,s as va,H as ga,D as kn,G as ht,C as pe,N as Ka,t as rt,u as ya,E as xa,R as wa,v as Ja,O as oo,Z as ei,w as ti,x as ni,y as un,z as fo,J as oi,K as Nt,Q as po,T as ai,X as ii,Y as Ro,_ as Oo,$ as ba,a0 as Sa,a1 as Sn}from"./three-Cjn2A0KG.js";const Io=new So,Mn=new se;class Ma extends qa{constructor(){super(),this.isLineSegmentsGeometry=!0,this.type="LineSegmentsGeometry";const e=[-1,2,0,1,2,0,-1,1,0,1,1,0,-1,0,0,1,0,0,-1,-1,0,1,-1,0],i=[-1,2,1,2,-1,1,1,1,-1,-1,1,-1,-1,-2,1,-2],a=[0,2,1,2,3,1,2,4,3,4,5,3,4,6,5,6,7,5];this.setIndex(a),this.setAttribute("position",new ln(e,3)),this.setAttribute("uv",new ln(i,2))}applyMatrix4(e){const i=this.attributes.instanceStart,a=this.attributes.instanceEnd;return i!==void 0&&(i.applyMatrix4(e),a.applyMatrix4(e),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}setPositions(e){let i;e instanceof Float32Array?i=e:Array.isArray(e)&&(i=new Float32Array(e));const a=new uo(i,6,1);return this.setAttribute("instanceStart",new Bt(a,3,0)),this.setAttribute("instanceEnd",new Bt(a,3,3)),this.computeBoundingBox(),this.computeBoundingSphere(),this}setColors(e){let i;e instanceof Float32Array?i=e:Array.isArray(e)&&(i=new Float32Array(e));const a=new uo(i,6,1);return this.setAttribute("instanceColorStart",new Bt(a,3,0)),this.setAttribute("instanceColorEnd",new Bt(a,3,3)),this}fromWireframeGeometry(e){return this.setPositions(e.attributes.position.array),this}fromEdgesGeometry(e){return this.setPositions(e.attributes.position.array),this}fromMesh(e){return this.fromWireframeGeometry(new ja(e.geometry)),this}fromLineSegments(e){const i=e.geometry;return this.setPositions(i.attributes.position.array),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new So);const e=this.attributes.instanceStart,i=this.attributes.instanceEnd;e!==void 0&&i!==void 0&&(this.boundingBox.setFromBufferAttribute(e),Io.setFromBufferAttribute(i),this.boundingBox.union(Io))}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new fa),this.boundingBox===null&&this.computeBoundingBox();const e=this.attributes.instanceStart,i=this.attributes.instanceEnd;if(e!==void 0&&i!==void 0){const a=this.boundingSphere.center;this.boundingBox.getCenter(a);let r=0;for(let p=0,v=e.count;p<v;p++)Mn.fromBufferAttribute(e,p),r=Math.max(r,a.distanceToSquared(Mn)),Mn.fromBufferAttribute(i,p),r=Math.max(r,a.distanceToSquared(Mn));this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error("THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.",this)}}toJSON(){}applyMatrix(e){return console.warn("THREE.LineSegmentsGeometry: applyMatrix() has been renamed to applyMatrix4()."),this.applyMatrix4(e)}}Pn.line={worldUnits:{value:1},linewidth:{value:1},resolution:{value:new Ht(1,1)},dashOffset:{value:0},dashScale:{value:1},dashSize:{value:1},gapSize:{value:1}};Ln.line={uniforms:da.merge([Pn.common,Pn.fog,Pn.line]),vertexShader:`
		#include <common>
		#include <color_pars_vertex>
		#include <fog_pars_vertex>
		#include <logdepthbuf_pars_vertex>
		#include <clipping_planes_pars_vertex>

		uniform float linewidth;
		uniform vec2 resolution;

		attribute vec3 instanceStart;
		attribute vec3 instanceEnd;

		attribute vec3 instanceColorStart;
		attribute vec3 instanceColorEnd;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#ifdef USE_DASH

			uniform float dashScale;
			attribute float instanceDistanceStart;
			attribute float instanceDistanceEnd;
			varying float vLineDistance;

		#endif

		void trimSegment( const in vec4 start, inout vec4 end ) {

			// trim end segment so it terminates between the camera plane and the near plane

			// conservative estimate of the near plane
			float a = projectionMatrix[ 2 ][ 2 ]; // 3nd entry in 3th column
			float b = projectionMatrix[ 3 ][ 2 ]; // 3nd entry in 4th column
			float nearEstimate = - 0.5 * b / a;

			float alpha = ( nearEstimate - start.z ) / ( end.z - start.z );

			end.xyz = mix( start.xyz, end.xyz, alpha );

		}

		void main() {

			#ifdef USE_COLOR

				vColor.xyz = ( position.y < 0.5 ) ? instanceColorStart : instanceColorEnd;

			#endif

			#ifdef USE_DASH

				vLineDistance = ( position.y < 0.5 ) ? dashScale * instanceDistanceStart : dashScale * instanceDistanceEnd;
				vUv = uv;

			#endif

			float aspect = resolution.x / resolution.y;

			// camera space
			vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );
			vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );

			#ifdef WORLD_UNITS

				worldStart = start.xyz;
				worldEnd = end.xyz;

			#else

				vUv = uv;

			#endif

			// special case for perspective projection, and segments that terminate either in, or behind, the camera plane
			// clearly the gpu firmware has a way of addressing this issue when projecting into ndc space
			// but we need to perform ndc-space calculations in the shader, so we must address this issue directly
			// perhaps there is a more elegant solution -- WestLangley

			bool perspective = ( projectionMatrix[ 2 ][ 3 ] == - 1.0 ); // 4th entry in the 3rd column

			if ( perspective ) {

				if ( start.z < 0.0 && end.z >= 0.0 ) {

					trimSegment( start, end );

				} else if ( end.z < 0.0 && start.z >= 0.0 ) {

					trimSegment( end, start );

				}

			}

			// clip space
			vec4 clipStart = projectionMatrix * start;
			vec4 clipEnd = projectionMatrix * end;

			// ndc space
			vec3 ndcStart = clipStart.xyz / clipStart.w;
			vec3 ndcEnd = clipEnd.xyz / clipEnd.w;

			// direction
			vec2 dir = ndcEnd.xy - ndcStart.xy;

			// account for clip-space aspect ratio
			dir.x *= aspect;
			dir = normalize( dir );

			#ifdef WORLD_UNITS

				vec3 worldDir = normalize( end.xyz - start.xyz );
				vec3 tmpFwd = normalize( mix( start.xyz, end.xyz, 0.5 ) );
				vec3 worldUp = normalize( cross( worldDir, tmpFwd ) );
				vec3 worldFwd = cross( worldDir, worldUp );
				worldPos = position.y < 0.5 ? start: end;

				// height offset
				float hw = linewidth * 0.5;
				worldPos.xyz += position.x < 0.0 ? hw * worldUp : - hw * worldUp;

				// don't extend the line if we're rendering dashes because we
				// won't be rendering the endcaps
				#ifndef USE_DASH

					// cap extension
					worldPos.xyz += position.y < 0.5 ? - hw * worldDir : hw * worldDir;

					// add width to the box
					worldPos.xyz += worldFwd * hw;

					// endcaps
					if ( position.y > 1.0 || position.y < 0.0 ) {

						worldPos.xyz -= worldFwd * 2.0 * hw;

					}

				#endif

				// project the worldpos
				vec4 clip = projectionMatrix * worldPos;

				// shift the depth of the projected points so the line
				// segments overlap neatly
				vec3 clipPose = ( position.y < 0.5 ) ? ndcStart : ndcEnd;
				clip.z = clipPose.z * clip.w;

			#else

				vec2 offset = vec2( dir.y, - dir.x );
				// undo aspect ratio adjustment
				dir.x /= aspect;
				offset.x /= aspect;

				// sign flip
				if ( position.x < 0.0 ) offset *= - 1.0;

				// endcaps
				if ( position.y < 0.0 ) {

					offset += - dir;

				} else if ( position.y > 1.0 ) {

					offset += dir;

				}

				// adjust for linewidth
				offset *= linewidth;

				// adjust for clip-space to screen-space conversion // maybe resolution should be based on viewport ...
				offset /= resolution.y;

				// select end
				vec4 clip = ( position.y < 0.5 ) ? clipStart : clipEnd;

				// back to clip space
				offset *= clip.w;

				clip.xy += offset;

			#endif

			gl_Position = clip;

			vec4 mvPosition = ( position.y < 0.5 ) ? start : end; // this is an approximation

			#include <logdepthbuf_vertex>
			#include <clipping_planes_vertex>
			#include <fog_vertex>

		}
		`,fragmentShader:`
		uniform vec3 diffuse;
		uniform float opacity;
		uniform float linewidth;

		#ifdef USE_DASH

			uniform float dashOffset;
			uniform float dashSize;
			uniform float gapSize;

		#endif

		varying float vLineDistance;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#include <common>
		#include <color_pars_fragment>
		#include <fog_pars_fragment>
		#include <logdepthbuf_pars_fragment>
		#include <clipping_planes_pars_fragment>

		vec2 closestLineToLine(vec3 p1, vec3 p2, vec3 p3, vec3 p4) {

			float mua;
			float mub;

			vec3 p13 = p1 - p3;
			vec3 p43 = p4 - p3;

			vec3 p21 = p2 - p1;

			float d1343 = dot( p13, p43 );
			float d4321 = dot( p43, p21 );
			float d1321 = dot( p13, p21 );
			float d4343 = dot( p43, p43 );
			float d2121 = dot( p21, p21 );

			float denom = d2121 * d4343 - d4321 * d4321;

			float numer = d1343 * d4321 - d1321 * d4343;

			mua = numer / denom;
			mua = clamp( mua, 0.0, 1.0 );
			mub = ( d1343 + d4321 * ( mua ) ) / d4343;
			mub = clamp( mub, 0.0, 1.0 );

			return vec2( mua, mub );

		}

		void main() {

			#include <clipping_planes_fragment>

			#ifdef USE_DASH

				if ( vUv.y < - 1.0 || vUv.y > 1.0 ) discard; // discard endcaps

				if ( mod( vLineDistance + dashOffset, dashSize + gapSize ) > dashSize ) discard; // todo - FIX

			#endif

			float alpha = opacity;

			#ifdef WORLD_UNITS

				// Find the closest points on the view ray and the line segment
				vec3 rayEnd = normalize( worldPos.xyz ) * 1e5;
				vec3 lineDir = worldEnd - worldStart;
				vec2 params = closestLineToLine( worldStart, worldEnd, vec3( 0.0, 0.0, 0.0 ), rayEnd );

				vec3 p1 = worldStart + lineDir * params.x;
				vec3 p2 = rayEnd * params.y;
				vec3 delta = p1 - p2;
				float len = length( delta );
				float norm = len / linewidth;

				#ifndef USE_DASH

					#ifdef USE_ALPHA_TO_COVERAGE

						float dnorm = fwidth( norm );
						alpha = 1.0 - smoothstep( 0.5 - dnorm, 0.5 + dnorm, norm );

					#else

						if ( norm > 0.5 ) {

							discard;

						}

					#endif

				#endif

			#else

				#ifdef USE_ALPHA_TO_COVERAGE

					// artifacts appear on some hardware if a derivative is taken within a conditional
					float a = vUv.x;
					float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
					float len2 = a * a + b * b;
					float dlen = fwidth( len2 );

					if ( abs( vUv.y ) > 1.0 ) {

						alpha = 1.0 - smoothstep( 1.0 - dlen, 1.0 + dlen, len2 );

					}

				#else

					if ( abs( vUv.y ) > 1.0 ) {

						float a = vUv.x;
						float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
						float len2 = a * a + b * b;

						if ( len2 > 1.0 ) discard;

					}

				#endif

			#endif

			vec4 diffuseColor = vec4( diffuse, alpha );

			#include <logdepthbuf_fragment>
			#include <color_fragment>

			gl_FragColor = vec4( diffuseColor.rgb, alpha );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>
			#include <fog_fragment>
			#include <premultiplied_alpha_fragment>

		}
		`};class Nn extends He{constructor(e){super({type:"LineMaterial",uniforms:da.clone(Ln.line.uniforms),vertexShader:Ln.line.vertexShader,fragmentShader:Ln.line.fragmentShader,clipping:!0}),this.isLineMaterial=!0,this.setValues(e)}get color(){return this.uniforms.diffuse.value}set color(e){this.uniforms.diffuse.value=e}get worldUnits(){return"WORLD_UNITS"in this.defines}set worldUnits(e){e===!0?this.defines.WORLD_UNITS="":delete this.defines.WORLD_UNITS}get linewidth(){return this.uniforms.linewidth.value}set linewidth(e){this.uniforms.linewidth&&(this.uniforms.linewidth.value=e)}get dashed(){return"USE_DASH"in this.defines}set dashed(e){e===!0!==this.dashed&&(this.needsUpdate=!0),e===!0?this.defines.USE_DASH="":delete this.defines.USE_DASH}get dashScale(){return this.uniforms.dashScale.value}set dashScale(e){this.uniforms.dashScale.value=e}get dashSize(){return this.uniforms.dashSize.value}set dashSize(e){this.uniforms.dashSize.value=e}get dashOffset(){return this.uniforms.dashOffset.value}set dashOffset(e){this.uniforms.dashOffset.value=e}get gapSize(){return this.uniforms.gapSize.value}set gapSize(e){this.uniforms.gapSize.value=e}get opacity(){return this.uniforms.opacity.value}set opacity(e){this.uniforms&&(this.uniforms.opacity.value=e)}get resolution(){return this.uniforms.resolution.value}set resolution(e){this.uniforms.resolution.value.copy(e)}get alphaToCoverage(){return"USE_ALPHA_TO_COVERAGE"in this.defines}set alphaToCoverage(e){this.defines&&(e===!0!==this.alphaToCoverage&&(this.needsUpdate=!0),e===!0?(this.defines.USE_ALPHA_TO_COVERAGE="",this.extensions.derivatives=!0):(delete this.defines.USE_ALPHA_TO_COVERAGE,this.extensions.derivatives=!1))}}const Uo=new se,$o=new se,Te=new Hn,Ce=new Hn,Ye=new Hn,ao=new se,io=new Mo,De=new Va,Bo=new se,En=new So,zn=new fa,Ke=new Hn;let tt,Ct;function Wo(t,e,i){return Ke.set(0,0,-e,1).applyMatrix4(t.projectionMatrix),Ke.multiplyScalar(1/Ke.w),Ke.x=Ct/i.width,Ke.y=Ct/i.height,Ke.applyMatrix4(t.projectionMatrixInverse),Ke.multiplyScalar(1/Ke.w),Math.abs(Math.max(Ke.x,Ke.y))}function ri(t,e){const i=t.matrixWorld,a=t.geometry,r=a.attributes.instanceStart,p=a.attributes.instanceEnd,v=Math.min(a.instanceCount,r.count);for(let f=0,w=v;f<w;f++){De.start.fromBufferAttribute(r,f),De.end.fromBufferAttribute(p,f),De.applyMatrix4(i);const g=new se,s=new se;tt.distanceSqToSegment(De.start,De.end,s,g),s.distanceTo(g)<Ct*.5&&e.push({point:s,pointOnLine:g,distance:tt.origin.distanceTo(s),object:t,face:null,faceIndex:f,uv:null,uv1:null})}}function si(t,e,i){const a=e.projectionMatrix,p=t.material.resolution,v=t.matrixWorld,f=t.geometry,w=f.attributes.instanceStart,g=f.attributes.instanceEnd,s=Math.min(f.instanceCount,w.count),d=-e.near;tt.at(1,Ye),Ye.w=1,Ye.applyMatrix4(e.matrixWorldInverse),Ye.applyMatrix4(a),Ye.multiplyScalar(1/Ye.w),Ye.x*=p.x/2,Ye.y*=p.y/2,Ye.z=0,ao.copy(Ye),io.multiplyMatrices(e.matrixWorldInverse,v);for(let m=0,E=s;m<E;m++){if(Te.fromBufferAttribute(w,m),Ce.fromBufferAttribute(g,m),Te.w=1,Ce.w=1,Te.applyMatrix4(io),Ce.applyMatrix4(io),Te.z>d&&Ce.z>d)continue;if(Te.z>d){const P=Te.z-Ce.z,A=(Te.z-d)/P;Te.lerp(Ce,A)}else if(Ce.z>d){const P=Ce.z-Te.z,A=(Ce.z-d)/P;Ce.lerp(Te,A)}Te.applyMatrix4(a),Ce.applyMatrix4(a),Te.multiplyScalar(1/Te.w),Ce.multiplyScalar(1/Ce.w),Te.x*=p.x/2,Te.y*=p.y/2,Ce.x*=p.x/2,Ce.y*=p.y/2,De.start.copy(Te),De.start.z=0,De.end.copy(Ce),De.end.z=0;const U=De.closestPointToPointParameter(ao,!0);De.at(U,Bo);const O=et.lerp(Te.z,Ce.z,U),W=O>=-1&&O<=1,L=ao.distanceTo(Bo)<Ct*.5;if(W&&L){De.start.fromBufferAttribute(w,m),De.end.fromBufferAttribute(g,m),De.start.applyMatrix4(v),De.end.applyMatrix4(v);const P=new se,A=new se;tt.distanceSqToSegment(De.start,De.end,A,P),i.push({point:A,pointOnLine:P,distance:tt.origin.distanceTo(A),object:t,face:null,faceIndex:m,uv:null,uv1:null})}}}class li extends ae{constructor(e=new Ma,i=new Nn({color:Math.random()*16777215})){super(e,i),this.isLineSegments2=!0,this.type="LineSegments2"}computeLineDistances(){const e=this.geometry,i=e.attributes.instanceStart,a=e.attributes.instanceEnd,r=new Float32Array(2*i.count);for(let v=0,f=0,w=i.count;v<w;v++,f+=2)Uo.fromBufferAttribute(i,v),$o.fromBufferAttribute(a,v),r[f]=f===0?0:r[f-1],r[f+1]=r[f]+Uo.distanceTo($o);const p=new uo(r,2,1);return e.setAttribute("instanceDistanceStart",new Bt(p,1,0)),e.setAttribute("instanceDistanceEnd",new Bt(p,1,1)),this}raycast(e,i){const a=this.material.worldUnits,r=e.camera;r===null&&!a&&console.error('LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.');const p=e.params.Line2!==void 0&&e.params.Line2.threshold||0;tt=e.ray;const v=this.matrixWorld,f=this.geometry,w=this.material;Ct=w.linewidth+p,f.boundingSphere===null&&f.computeBoundingSphere(),zn.copy(f.boundingSphere).applyMatrix4(v);let g;if(a)g=Ct*.5;else{const d=Math.max(r.near,zn.distanceToPoint(tt.origin));g=Wo(r,d,w.resolution)}if(zn.radius+=g,tt.intersectsSphere(zn)===!1)return;f.boundingBox===null&&f.computeBoundingBox(),En.copy(f.boundingBox).applyMatrix4(v);let s;if(a)s=Ct*.5;else{const d=Math.max(r.near,En.distanceToPoint(tt.origin));s=Wo(r,d,w.resolution)}En.expandByScalar(s),tt.intersectsBox(En)!==!1&&(a?ri(this,i):si(this,r,i))}}class zo extends Ma{constructor(){super(),this.isLineGeometry=!0,this.type="LineGeometry"}setPositions(e){const i=e.length-3,a=new Float32Array(2*i);for(let r=0;r<i;r+=3)a[2*r]=e[r],a[2*r+1]=e[r+1],a[2*r+2]=e[r+2],a[2*r+3]=e[r+3],a[2*r+4]=e[r+4],a[2*r+5]=e[r+5];return super.setPositions(a),this}setColors(e){const i=e.length-3,a=new Float32Array(2*i);for(let r=0;r<i;r+=3)a[2*r]=e[r],a[2*r+1]=e[r+1],a[2*r+2]=e[r+2],a[2*r+3]=e[r+3],a[2*r+4]=e[r+4],a[2*r+5]=e[r+5];return super.setColors(a),this}fromLine(e){const i=e.geometry;return this.setPositions(i.attributes.position.array),this}}class Ea extends li{constructor(e=new zo,i=new Nn({color:Math.random()*16777215})){super(e,i),this.isLine2=!0,this.type="Line2"}}class za extends Eo{constructor(e=null){super();const i=new pa;i.deleteAttribute("uv");const a=new Ve({side:Za}),r=new Ve;let p=5;e!==null&&e._useLegacyLights===!1&&(p=900);const v=new Xa(16777215,p,28,2);v.position.set(.418,16.199,.3),this.add(v);const f=new ae(i,a);f.position.set(-.757,13.219,.717),f.scale.set(31.713,28.305,28.591),this.add(f);const w=new ae(i,r);w.position.set(-10.906,2.009,1.846),w.rotation.set(0,-.195,0),w.scale.set(2.328,7.905,4.651),this.add(w);const g=new ae(i,r);g.position.set(-5.607,-.754,-.758),g.rotation.set(0,.994,0),g.scale.set(1.97,1.534,3.955),this.add(g);const s=new ae(i,r);s.position.set(6.167,.857,7.803),s.rotation.set(0,.561,0),s.scale.set(3.927,6.285,3.687),this.add(s);const d=new ae(i,r);d.position.set(-2.017,.018,6.124),d.rotation.set(0,.333,0),d.scale.set(2.002,4.566,2.064),this.add(d);const m=new ae(i,r);m.position.set(2.291,-.756,-2.621),m.rotation.set(0,-.286,0),m.scale.set(1.546,1.552,1.496),this.add(m);const E=new ae(i,r);E.position.set(-2.193,-.369,-5.547),E.rotation.set(0,.516,0),E.scale.set(3.875,3.487,2.986),this.add(E);const T=new ae(i,Ut(50));T.position.set(-16.116,14.37,8.208),T.scale.set(.1,2.428,2.739),this.add(T);const U=new ae(i,Ut(50));U.position.set(-16.109,18.021,-8.207),U.scale.set(.1,2.425,2.751),this.add(U);const O=new ae(i,Ut(17));O.position.set(14.904,12.198,-1.832),O.scale.set(.15,4.265,6.331),this.add(O);const W=new ae(i,Ut(43));W.position.set(-.462,8.89,14.52),W.scale.set(4.38,5.441,.088),this.add(W);const L=new ae(i,Ut(20));L.position.set(3.235,11.486,-12.541),L.scale.set(2.5,2,.1),this.add(L);const P=new ae(i,Ut(100));P.position.set(0,20,0),P.scale.set(1,.1,1),this.add(P)}dispose(){const e=new Set;this.traverse(i=>{i.isMesh&&(e.add(i.geometry),e.add(i.material))});for(const i of e)i.dispose()}}function Ut(t){const e=new Wt;return e.color.setScalar(t),e}function _n(t,e){return t==null||e==null?NaN:t<e?-1:t>e?1:t>=e?0:NaN}function ci(t,e){return t==null||e==null?NaN:e<t?-1:e>t?1:e>=t?0:NaN}function Ta(t){let e,i,a;t.length!==2?(e=_n,i=(f,w)=>_n(t(f),w),a=(f,w)=>t(f)-w):(e=t===_n||t===ci?t:ui,i=t,a=t);function r(f,w,g=0,s=f.length){if(g<s){if(e(w,w)!==0)return s;do{const d=g+s>>>1;i(f[d],w)<0?g=d+1:s=d}while(g<s)}return g}function p(f,w,g=0,s=f.length){if(g<s){if(e(w,w)!==0)return s;do{const d=g+s>>>1;i(f[d],w)<=0?g=d+1:s=d}while(g<s)}return g}function v(f,w,g=0,s=f.length){const d=r(f,w,g,s-1);return d>g&&a(f[d-1],w)>-a(f[d],w)?d-1:d}return{left:r,center:v,right:p}}function ui(){return 0}function fi(t){return t===null?NaN:+t}Ta(_n);Ta(fi).center;class di{constructor(){this._partials=new Float64Array(32),this._n=0}add(e){const i=this._partials;let a=0;for(let r=0;r<this._n&&r<32;r++){const p=i[r],v=e+p,f=Math.abs(e)<Math.abs(p)?e-(v-p):p-(v-e);f&&(i[a++]=f),e=v}return i[a]=e,this._n=a+1,this}valueOf(){const e=this._partials;let i=this._n,a,r,p,v=0;if(i>0){for(v=e[--i];i>0&&(a=v,r=e[--i],v=a+r,p=r-(v-a),!p););i>0&&(p<0&&e[i-1]<0||p>0&&e[i-1]>0)&&(r=p*2,a=v+r,r==a-v&&(v=a))}return v}}function*pi(t){for(const e of t)yield*e}function Ca(t){return Array.from(pi(t))}var fe=1e-6,ne=Math.PI,Ue=ne/2,Fo=ne/4,Ne=ne*2,We=180/ne,we=ne/180,he=Math.abs,Da=Math.atan,fn=Math.atan2,ge=Math.cos,mi=Math.exp,hi=Math.log,ye=Math.sin,vi=Math.sign||function(t){return t>0?1:t<0?-1:0},Gn=Math.sqrt,gi=Math.tan;function yi(t){return t>1?0:t<-1?ne:Math.acos(t)}function dn(t){return t>1?Ue:t<-1?-Ue:Math.asin(t)}function rn(){}function In(t,e){t&&No.hasOwnProperty(t.type)&&No[t.type](t,e)}var Ho={Feature:function(t,e){In(t.geometry,e)},FeatureCollection:function(t,e){for(var i=t.features,a=-1,r=i.length;++a<r;)In(i[a].geometry,e)}},No={Sphere:function(t,e){e.sphere()},Point:function(t,e){t=t.coordinates,e.point(t[0],t[1],t[2])},MultiPoint:function(t,e){for(var i=t.coordinates,a=-1,r=i.length;++a<r;)t=i[a],e.point(t[0],t[1],t[2])},LineString:function(t,e){mo(t.coordinates,e,0)},MultiLineString:function(t,e){for(var i=t.coordinates,a=-1,r=i.length;++a<r;)mo(i[a],e,0)},Polygon:function(t,e){Go(t.coordinates,e)},MultiPolygon:function(t,e){for(var i=t.coordinates,a=-1,r=i.length;++a<r;)Go(i[a],e)},GeometryCollection:function(t,e){for(var i=t.geometries,a=-1,r=i.length;++a<r;)In(i[a],e)}};function mo(t,e,i){var a=-1,r=t.length-i,p;for(e.lineStart();++a<r;)p=t[a],e.point(p[0],p[1],p[2]);e.lineEnd()}function Go(t,e){var i=-1,a=t.length;for(e.polygonStart();++i<a;)mo(t[i],e,1);e.polygonEnd()}function xi(t,e){t&&Ho.hasOwnProperty(t.type)?Ho[t.type](t,e):In(t,e)}function ho(t){return[fn(t[1],t[0]),dn(t[2])]}function qt(t){var e=t[0],i=t[1],a=ge(i);return[a*ge(e),a*ye(e),ye(i)]}function Tn(t,e){return t[0]*e[0]+t[1]*e[1]+t[2]*e[2]}function Un(t,e){return[t[1]*e[2]-t[2]*e[1],t[2]*e[0]-t[0]*e[2],t[0]*e[1]-t[1]*e[0]]}function ro(t,e){t[0]+=e[0],t[1]+=e[1],t[2]+=e[2]}function Cn(t,e){return[t[0]*e,t[1]*e,t[2]*e]}function vo(t){var e=Gn(t[0]*t[0]+t[1]*t[1]+t[2]*t[2]);t[0]/=e,t[1]/=e,t[2]/=e}function go(t,e){function i(a,r){return a=t(a,r),e(a[0],a[1])}return t.invert&&e.invert&&(i.invert=function(a,r){return a=e.invert(a,r),a&&t.invert(a[0],a[1])}),i}function yo(t,e){return he(t)>ne&&(t-=Math.round(t/Ne)*Ne),[t,e]}yo.invert=yo;function Aa(t,e,i){return(t%=Ne)?e||i?go(jo(t),Vo(e,i)):jo(t):e||i?Vo(e,i):yo}function qo(t){return function(e,i){return e+=t,he(e)>ne&&(e-=Math.round(e/Ne)*Ne),[e,i]}}function jo(t){var e=qo(t);return e.invert=qo(-t),e}function Vo(t,e){var i=ge(t),a=ye(t),r=ge(e),p=ye(e);function v(f,w){var g=ge(w),s=ge(f)*g,d=ye(f)*g,m=ye(w),E=m*i+s*a;return[fn(d*r-E*p,s*i-m*a),dn(E*r+d*p)]}return v.invert=function(f,w){var g=ge(w),s=ge(f)*g,d=ye(f)*g,m=ye(w),E=m*r-d*p;return[fn(d*r+m*p,s*i+E*a),dn(E*i-s*a)]},v}function wi(t){t=Aa(t[0]*we,t[1]*we,t.length>2?t[2]*we:0);function e(i){return i=t(i[0]*we,i[1]*we),i[0]*=We,i[1]*=We,i}return e.invert=function(i){return i=t.invert(i[0]*we,i[1]*we),i[0]*=We,i[1]*=We,i},e}function bi(t,e,i,a,r,p){if(i){var v=ge(e),f=ye(e),w=a*i;r==null?(r=e+a*Ne,p=e-w/2):(r=Zo(v,r),p=Zo(v,p),(a>0?r<p:r>p)&&(r+=a*Ne));for(var g,s=r;a>0?s>p:s<p;s-=w)g=ho([v,-f*ge(s),-f*ye(s)]),t.point(g[0],g[1])}}function Zo(t,e){e=qt(e),e[0]-=t,vo(e);var i=yi(-e[1]);return((-e[2]<0?-i:i)+Ne-fe)%Ne}function La(){var t=[],e;return{point:function(i,a,r){e.push([i,a,r])},lineStart:function(){t.push(e=[])},lineEnd:rn,rejoin:function(){t.length>1&&t.push(t.pop().concat(t.shift()))},result:function(){var i=t;return t=[],e=null,i}}}function Rn(t,e){return he(t[0]-e[0])<fe&&he(t[1]-e[1])<fe}function Dn(t,e,i,a){this.x=t,this.z=e,this.o=i,this.e=a,this.v=!1,this.n=this.p=null}function Pa(t,e,i,a,r){var p=[],v=[],f,w;if(t.forEach(function(T){if(!((U=T.length-1)<=0)){var U,O=T[0],W=T[U],L;if(Rn(O,W)){if(!O[2]&&!W[2]){for(r.lineStart(),f=0;f<U;++f)r.point((O=T[f])[0],O[1]);r.lineEnd();return}W[0]+=2*fe}p.push(L=new Dn(O,T,null,!0)),v.push(L.o=new Dn(O,null,L,!1)),p.push(L=new Dn(W,T,null,!1)),v.push(L.o=new Dn(W,null,L,!0))}}),!!p.length){for(v.sort(e),Xo(p),Xo(v),f=0,w=v.length;f<w;++f)v[f].e=i=!i;for(var g=p[0],s,d;;){for(var m=g,E=!0;m.v;)if((m=m.n)===g)return;s=m.z,r.lineStart();do{if(m.v=m.o.v=!0,m.e){if(E)for(f=0,w=s.length;f<w;++f)r.point((d=s[f])[0],d[1]);else a(m.x,m.n.x,1,r);m=m.n}else{if(E)for(s=m.p.z,f=s.length-1;f>=0;--f)r.point((d=s[f])[0],d[1]);else a(m.x,m.p.x,-1,r);m=m.p}m=m.o,s=m.z,E=!E}while(!m.v);r.lineEnd()}}}function Xo(t){if(e=t.length){for(var e,i=0,a=t[0],r;++i<e;)a.n=r=t[i],r.p=a,a=r;a.n=r=t[0],r.p=a}}function so(t){return he(t[0])<=ne?t[0]:vi(t[0])*((he(t[0])+ne)%Ne-ne)}function Si(t,e){var i=so(e),a=e[1],r=ye(a),p=[ye(i),-ge(i),0],v=0,f=0,w=new di;r===1?a=Ue+fe:r===-1&&(a=-Ue-fe);for(var g=0,s=t.length;g<s;++g)if(m=(d=t[g]).length)for(var d,m,E=d[m-1],T=so(E),U=E[1]/2+Fo,O=ye(U),W=ge(U),L=0;L<m;++L,T=A,O=B,W=_,E=P){var P=d[L],A=so(P),n=P[1]/2+Fo,B=ye(n),_=ge(n),N=A-T,q=N>=0?1:-1,V=q*N,j=V>ne,le=O*B;if(w.add(fn(le*q*ye(V),W*_+le*ge(V))),v+=j?N+q*Ne:N,j^T>=i^A>=i){var oe=Un(qt(E),qt(P));vo(oe);var Q=Un(p,oe);vo(Q);var C=(j^N>=0?-1:1)*dn(Q[2]);(a>C||a===C&&(oe[0]||oe[1]))&&(f+=j^N>=0?1:-1)}}return(v<-fe||v<fe&&w<-1e-12)^f&1}function ka(t,e,i,a){return function(r){var p=e(r),v=La(),f=e(v),w=!1,g,s,d,m={point:E,lineStart:U,lineEnd:O,polygonStart:function(){m.point=W,m.lineStart=L,m.lineEnd=P,s=[],g=[]},polygonEnd:function(){m.point=E,m.lineStart=U,m.lineEnd=O,s=Ca(s);var A=Si(g,a);s.length?(w||(r.polygonStart(),w=!0),Pa(s,Ei,A,i,r)):A&&(w||(r.polygonStart(),w=!0),r.lineStart(),i(null,null,1,r),r.lineEnd()),w&&(r.polygonEnd(),w=!1),s=g=null},sphere:function(){r.polygonStart(),r.lineStart(),i(null,null,1,r),r.lineEnd(),r.polygonEnd()}};function E(A,n){t(A,n)&&r.point(A,n)}function T(A,n){p.point(A,n)}function U(){m.point=T,p.lineStart()}function O(){m.point=E,p.lineEnd()}function W(A,n){d.push([A,n]),f.point(A,n)}function L(){f.lineStart(),d=[]}function P(){W(d[0][0],d[0][1]),f.lineEnd();var A=f.clean(),n=v.result(),B,_=n.length,N,q,V;if(d.pop(),g.push(d),d=null,!!_){if(A&1){if(q=n[0],(N=q.length-1)>0){for(w||(r.polygonStart(),w=!0),r.lineStart(),B=0;B<N;++B)r.point((V=q[B])[0],V[1]);r.lineEnd()}return}_>1&&A&2&&n.push(n.pop().concat(n.shift())),s.push(n.filter(Mi))}}return m}}function Mi(t){return t.length>1}function Ei(t,e){return((t=t.x)[0]<0?t[1]-Ue-fe:Ue-t[1])-((e=e.x)[0]<0?e[1]-Ue-fe:Ue-e[1])}var Qo=ka(function(){return!0},zi,Ci,[-ne,-Ue]);function zi(t){var e=NaN,i=NaN,a=NaN,r;return{lineStart:function(){t.lineStart(),r=1},point:function(p,v){var f=p>0?ne:-ne,w=he(p-e);he(w-ne)<fe?(t.point(e,i=(i+v)/2>0?Ue:-Ue),t.point(a,i),t.lineEnd(),t.lineStart(),t.point(f,i),t.point(p,i),r=0):a!==f&&w>=ne&&(he(e-a)<fe&&(e-=a*fe),he(p-f)<fe&&(p-=f*fe),i=Ti(e,i,p,v),t.point(a,i),t.lineEnd(),t.lineStart(),t.point(f,i),r=0),t.point(e=p,i=v),a=f},lineEnd:function(){t.lineEnd(),e=i=NaN},clean:function(){return 2-r}}}function Ti(t,e,i,a){var r,p,v=ye(t-i);return he(v)>fe?Da((ye(e)*(p=ge(a))*ye(i)-ye(a)*(r=ge(e))*ye(t))/(r*p*v)):(e+a)/2}function Ci(t,e,i,a){var r;if(t==null)r=i*Ue,a.point(-ne,r),a.point(0,r),a.point(ne,r),a.point(ne,0),a.point(ne,-r),a.point(0,-r),a.point(-ne,-r),a.point(-ne,0),a.point(-ne,r);else if(he(t[0]-e[0])>fe){var p=t[0]<e[0]?ne:-ne;r=i*p/2,a.point(-p,r),a.point(0,r),a.point(p,r)}else a.point(e[0],e[1])}function Di(t){var e=ge(t),i=2*we,a=e>0,r=he(e)>fe;function p(s,d,m,E){bi(E,t,i,m,s,d)}function v(s,d){return ge(s)*ge(d)>e}function f(s){var d,m,E,T,U;return{lineStart:function(){T=E=!1,U=1},point:function(O,W){var L=[O,W],P,A=v(O,W),n=a?A?0:g(O,W):A?g(O+(O<0?ne:-ne),W):0;if(!d&&(T=E=A)&&s.lineStart(),A!==E&&(P=w(d,L),(!P||Rn(d,P)||Rn(L,P))&&(L[2]=1)),A!==E)U=0,A?(s.lineStart(),P=w(L,d),s.point(P[0],P[1])):(P=w(d,L),s.point(P[0],P[1],2),s.lineEnd()),d=P;else if(r&&d&&a^A){var B;!(n&m)&&(B=w(L,d,!0))&&(U=0,a?(s.lineStart(),s.point(B[0][0],B[0][1]),s.point(B[1][0],B[1][1]),s.lineEnd()):(s.point(B[1][0],B[1][1]),s.lineEnd(),s.lineStart(),s.point(B[0][0],B[0][1],3)))}A&&(!d||!Rn(d,L))&&s.point(L[0],L[1]),d=L,E=A,m=n},lineEnd:function(){E&&s.lineEnd(),d=null},clean:function(){return U|(T&&E)<<1}}}function w(s,d,m){var E=qt(s),T=qt(d),U=[1,0,0],O=Un(E,T),W=Tn(O,O),L=O[0],P=W-L*L;if(!P)return!m&&s;var A=e*W/P,n=-e*L/P,B=Un(U,O),_=Cn(U,A),N=Cn(O,n);ro(_,N);var q=B,V=Tn(_,q),j=Tn(q,q),le=V*V-j*(Tn(_,_)-1);if(!(le<0)){var oe=Gn(le),Q=Cn(q,(-V-oe)/j);if(ro(Q,_),Q=ho(Q),!m)return Q;var C=s[0],X=d[0],te=s[1],ce=d[1],J;X<C&&(J=C,C=X,X=J);var Pe=X-C,me=he(Pe-ne)<fe,ze=me||Pe<fe;if(!me&&ce<te&&(J=te,te=ce,ce=J),ze?me?te+ce>0^Q[1]<(he(Q[0]-C)<fe?te:ce):te<=Q[1]&&Q[1]<=ce:Pe>ne^(C<=Q[0]&&Q[0]<=X)){var ie=Cn(q,(-V+oe)/j);return ro(ie,_),[Q,ho(ie)]}}}function g(s,d){var m=a?t:ne-t,E=0;return s<-m?E|=1:s>m&&(E|=2),d<-m?E|=4:d>m&&(E|=8),E}return ka(v,f,p,a?[0,-t]:[-ne,t-ne])}function Ai(t,e,i,a,r,p){var v=t[0],f=t[1],w=e[0],g=e[1],s=0,d=1,m=w-v,E=g-f,T;if(T=i-v,!(!m&&T>0)){if(T/=m,m<0){if(T<s)return;T<d&&(d=T)}else if(m>0){if(T>d)return;T>s&&(s=T)}if(T=r-v,!(!m&&T<0)){if(T/=m,m<0){if(T>d)return;T>s&&(s=T)}else if(m>0){if(T<s)return;T<d&&(d=T)}if(T=a-f,!(!E&&T>0)){if(T/=E,E<0){if(T<s)return;T<d&&(d=T)}else if(E>0){if(T>d)return;T>s&&(s=T)}if(T=p-f,!(!E&&T<0)){if(T/=E,E<0){if(T>d)return;T>s&&(s=T)}else if(E>0){if(T<s)return;T<d&&(d=T)}return s>0&&(t[0]=v+s*m,t[1]=f+s*E),d<1&&(e[0]=v+d*m,e[1]=f+d*E),!0}}}}}var sn=1e9,An=-sn;function Li(t,e,i,a){function r(g,s){return t<=g&&g<=i&&e<=s&&s<=a}function p(g,s,d,m){var E=0,T=0;if(g==null||(E=v(g,d))!==(T=v(s,d))||w(g,s)<0^d>0)do m.point(E===0||E===3?t:i,E>1?a:e);while((E=(E+d+4)%4)!==T);else m.point(s[0],s[1])}function v(g,s){return he(g[0]-t)<fe?s>0?0:3:he(g[0]-i)<fe?s>0?2:1:he(g[1]-e)<fe?s>0?1:0:s>0?3:2}function f(g,s){return w(g.x,s.x)}function w(g,s){var d=v(g,1),m=v(s,1);return d!==m?d-m:d===0?s[1]-g[1]:d===1?g[0]-s[0]:d===2?g[1]-s[1]:s[0]-g[0]}return function(g){var s=g,d=La(),m,E,T,U,O,W,L,P,A,n,B,_={point:N,lineStart:le,lineEnd:oe,polygonStart:V,polygonEnd:j};function N(C,X){r(C,X)&&s.point(C,X)}function q(){for(var C=0,X=0,te=E.length;X<te;++X)for(var ce=E[X],J=1,Pe=ce.length,me=ce[0],ze,ie,xe=me[0],$e=me[1];J<Pe;++J)ze=xe,ie=$e,me=ce[J],xe=me[0],$e=me[1],ie<=a?$e>a&&(xe-ze)*(a-ie)>($e-ie)*(t-ze)&&++C:$e<=a&&(xe-ze)*(a-ie)<($e-ie)*(t-ze)&&--C;return C}function V(){s=d,m=[],E=[],B=!0}function j(){var C=q(),X=B&&C,te=(m=Ca(m)).length;(X||te)&&(g.polygonStart(),X&&(g.lineStart(),p(null,null,1,g),g.lineEnd()),te&&Pa(m,f,C,p,g),g.polygonEnd()),s=g,m=E=T=null}function le(){_.point=Q,E&&E.push(T=[]),n=!0,A=!1,L=P=NaN}function oe(){m&&(Q(U,O),W&&A&&d.rejoin(),m.push(d.result())),_.point=N,A&&s.lineEnd()}function Q(C,X){var te=r(C,X);if(E&&T.push([C,X]),n)U=C,O=X,W=te,n=!1,te&&(s.lineStart(),s.point(C,X));else if(te&&A)s.point(C,X);else{var ce=[L=Math.max(An,Math.min(sn,L)),P=Math.max(An,Math.min(sn,P))],J=[C=Math.max(An,Math.min(sn,C)),X=Math.max(An,Math.min(sn,X))];Ai(ce,J,t,e,i,a)?(A||(s.lineStart(),s.point(ce[0],ce[1])),s.point(J[0],J[1]),te||s.lineEnd(),B=!1):te&&(s.lineStart(),s.point(C,X),B=!1)}L=C,P=X,A=te}return _}}var Yo=t=>t,jt=1/0,$n=jt,pn=-jt,Bn=pn,Ko={point:Pi,lineStart:rn,lineEnd:rn,polygonStart:rn,polygonEnd:rn,result:function(){var t=[[jt,$n],[pn,Bn]];return pn=Bn=-($n=jt=1/0),t}};function Pi(t,e){t<jt&&(jt=t),t>pn&&(pn=t),e<$n&&($n=e),e>Bn&&(Bn=e)}function To(t){return function(e){var i=new xo;for(var a in t)i[a]=t[a];return i.stream=e,i}}function xo(){}xo.prototype={constructor:xo,point:function(t,e){this.stream.point(t,e)},sphere:function(){this.stream.sphere()},lineStart:function(){this.stream.lineStart()},lineEnd:function(){this.stream.lineEnd()},polygonStart:function(){this.stream.polygonStart()},polygonEnd:function(){this.stream.polygonEnd()}};function Co(t,e,i){var a=t.clipExtent&&t.clipExtent();return t.scale(150).translate([0,0]),a!=null&&t.clipExtent(null),xi(i,t.stream(Ko)),e(Ko.result()),a!=null&&t.clipExtent(a),t}function _a(t,e,i){return Co(t,function(a){var r=e[1][0]-e[0][0],p=e[1][1]-e[0][1],v=Math.min(r/(a[1][0]-a[0][0]),p/(a[1][1]-a[0][1])),f=+e[0][0]+(r-v*(a[1][0]+a[0][0]))/2,w=+e[0][1]+(p-v*(a[1][1]+a[0][1]))/2;t.scale(150*v).translate([f,w])},i)}function ki(t,e,i){return _a(t,[[0,0],e],i)}function _i(t,e,i){return Co(t,function(a){var r=+e,p=r/(a[1][0]-a[0][0]),v=(r-p*(a[1][0]+a[0][0]))/2,f=-p*a[0][1];t.scale(150*p).translate([v,f])},i)}function Ri(t,e,i){return Co(t,function(a){var r=+e,p=r/(a[1][1]-a[0][1]),v=-p*a[0][0],f=(r-p*(a[1][1]+a[0][1]))/2;t.scale(150*p).translate([v,f])},i)}var Jo=16,Oi=ge(30*we);function ea(t,e){return+e?Ui(t,e):Ii(t)}function Ii(t){return To({point:function(e,i){e=t(e,i),this.stream.point(e[0],e[1])}})}function Ui(t,e){function i(a,r,p,v,f,w,g,s,d,m,E,T,U,O){var W=g-a,L=s-r,P=W*W+L*L;if(P>4*e&&U--){var A=v+m,n=f+E,B=w+T,_=Gn(A*A+n*n+B*B),N=dn(B/=_),q=he(he(B)-1)<fe||he(p-d)<fe?(p+d)/2:fn(n,A),V=t(q,N),j=V[0],le=V[1],oe=j-a,Q=le-r,C=L*oe-W*Q;(C*C/P>e||he((W*oe+L*Q)/P-.5)>.3||v*m+f*E+w*T<Oi)&&(i(a,r,p,v,f,w,j,le,q,A/=_,n/=_,B,U,O),O.point(j,le),i(j,le,q,A,n,B,g,s,d,m,E,T,U,O))}}return function(a){var r,p,v,f,w,g,s,d,m,E,T,U,O={point:W,lineStart:L,lineEnd:A,polygonStart:function(){a.polygonStart(),O.lineStart=n},polygonEnd:function(){a.polygonEnd(),O.lineStart=L}};function W(N,q){N=t(N,q),a.point(N[0],N[1])}function L(){d=NaN,O.point=P,a.lineStart()}function P(N,q){var V=qt([N,q]),j=t(N,q);i(d,m,s,E,T,U,d=j[0],m=j[1],s=N,E=V[0],T=V[1],U=V[2],Jo,a),a.point(d,m)}function A(){O.point=W,a.lineEnd()}function n(){L(),O.point=B,O.lineEnd=_}function B(N,q){P(r=N,q),p=d,v=m,f=E,w=T,g=U,O.point=P}function _(){i(d,m,s,E,T,U,p,v,r,f,w,g,Jo,a),O.lineEnd=A,A()}return O}}var $i=To({point:function(t,e){this.stream.point(t*we,e*we)}});function Bi(t){return To({point:function(e,i){var a=t(e,i);return this.stream.point(a[0],a[1])}})}function Wi(t,e,i,a,r){function p(v,f){return v*=a,f*=r,[e+t*v,i-t*f]}return p.invert=function(v,f){return[(v-e)/t*a,(i-f)/t*r]},p}function ta(t,e,i,a,r,p){if(!p)return Wi(t,e,i,a,r);var v=ge(p),f=ye(p),w=v*t,g=f*t,s=v/t,d=f/t,m=(f*i-v*e)/t,E=(f*e+v*i)/t;function T(U,O){return U*=a,O*=r,[w*U-g*O+e,i-g*U-w*O]}return T.invert=function(U,O){return[a*(s*U-d*O+m),r*(E-d*U-s*O)]},T}function Fi(t){return Hi(function(){return t})()}function Hi(t){var e,i=150,a=480,r=250,p=0,v=0,f=0,w=0,g=0,s,d=0,m=1,E=1,T=null,U=Qo,O=null,W,L,P,A=Yo,n=.5,B,_,N,q,V;function j(C){return N(C[0]*we,C[1]*we)}function le(C){return C=N.invert(C[0],C[1]),C&&[C[0]*We,C[1]*We]}j.stream=function(C){return q&&V===C?q:q=$i(Bi(s)(U(B(A(V=C)))))},j.preclip=function(C){return arguments.length?(U=C,T=void 0,Q()):U},j.postclip=function(C){return arguments.length?(A=C,O=W=L=P=null,Q()):A},j.clipAngle=function(C){return arguments.length?(U=+C?Di(T=C*we):(T=null,Qo),Q()):T*We},j.clipExtent=function(C){return arguments.length?(A=C==null?(O=W=L=P=null,Yo):Li(O=+C[0][0],W=+C[0][1],L=+C[1][0],P=+C[1][1]),Q()):O==null?null:[[O,W],[L,P]]},j.scale=function(C){return arguments.length?(i=+C,oe()):i},j.translate=function(C){return arguments.length?(a=+C[0],r=+C[1],oe()):[a,r]},j.center=function(C){return arguments.length?(p=C[0]%360*we,v=C[1]%360*we,oe()):[p*We,v*We]},j.rotate=function(C){return arguments.length?(f=C[0]%360*we,w=C[1]%360*we,g=C.length>2?C[2]%360*we:0,oe()):[f*We,w*We,g*We]},j.angle=function(C){return arguments.length?(d=C%360*we,oe()):d*We},j.reflectX=function(C){return arguments.length?(m=C?-1:1,oe()):m<0},j.reflectY=function(C){return arguments.length?(E=C?-1:1,oe()):E<0},j.precision=function(C){return arguments.length?(B=ea(_,n=C*C),Q()):Gn(n)},j.fitExtent=function(C,X){return _a(j,C,X)},j.fitSize=function(C,X){return ki(j,C,X)},j.fitWidth=function(C,X){return _i(j,C,X)},j.fitHeight=function(C,X){return Ri(j,C,X)};function oe(){var C=ta(i,0,0,m,E,d).apply(null,e(p,v)),X=ta(i,a-C[0],r-C[1],m,E,d);return s=Aa(f,w,g),_=go(e,X),N=go(s,_),B=ea(_,n),Q()}function Q(){return q=V=null,j}return function(){return e=t.apply(this,arguments),j.invert=e.invert&&le,oe()}}function Do(t,e){return[t,hi(gi((Ue+e)/2))]}Do.invert=function(t,e){return[t,2*Da(mi(e))-Ue]};function Ao(){return Ni(Do).scale(961/Ne)}function Ni(t){var e=Fi(t),i=e.center,a=e.scale,r=e.translate,p=e.clipExtent,v=null,f,w,g;e.scale=function(d){return arguments.length?(a(d),s()):a()},e.translate=function(d){return arguments.length?(r(d),s()):r()},e.center=function(d){return arguments.length?(i(d),s()):i()},e.clipExtent=function(d){return arguments.length?(d==null?v=f=w=g=null:(v=+d[0][0],f=+d[0][1],w=+d[1][0],g=+d[1][1]),s()):v==null?null:[[v,f],[w,g]]};function s(){var d=ne*a(),m=e(wi(e.rotate()).invert([0,0]));return p(v==null?[[m[0]-d,m[1]-d],[m[0]+d,m[1]+d]]:t===Do?[[Math.max(m[0]-d,v),f],[Math.min(m[0]+d,w),g]]:[[v,Math.max(m[1]-d,f)],[w,Math.min(m[1]+d,g)]])}return s()}function na(t,e){return[t,e]}na.invert=na;const Vt={A:{id:"A",label:"Zona A",range:"0–15 km",flete:20},B:{id:"B",label:"Zona B",range:"15–30 km",flete:30},C:{id:"C",label:"Zona C",range:"30–45 km",flete:40},D:{id:"D",label:"Zona D",range:"+45 km",flete:null}},Ie={"la-libertad":{name:"La Libertad",capital:"Santa Tecla",km:32,minutes:37,zone:"B"},"santa-ana":{name:"Santa Ana",capital:"Santa Ana",km:28,minutes:32,zone:"C"},"san-salvador":{name:"San Salvador",capital:"San Salvador",km:47.8,minutes:49,zone:"C"},sonsonate:{name:"Sonsonate",capital:"Sonsonate",km:56.7,minutes:57,zone:"D"},ahuachapan:{name:"Ahuachapán",capital:"Ahuachapán",km:58.2,minutes:56,zone:"D"},cuscatlan:{name:"Cuscatlán",capital:"Cojutepeque",km:78.9,minutes:76,zone:"D"},"la-paz":{name:"La Paz",capital:"Zacatecoluca",km:96.3,minutes:107,zone:"D"},"san-vicente":{name:"San Vicente",capital:"San Vicente",km:101.9,minutes:98,zone:"D"},chalatenango:{name:"Chalatenango",capital:"Chalatenango",km:105.8,minutes:100,zone:"D"},cabanas:{name:"Cabañas",capital:"Sensuntepeque",km:125.4,minutes:130,zone:"D"},usulutan:{name:"Usulután",capital:"Usulután",km:153.3,minutes:174,zone:"D"},"san-miguel":{name:"San Miguel",capital:"San Miguel",km:177.8,minutes:168,zone:"D"},morazan:{name:"Morazán",capital:"San Francisco Gotera",km:207.3,minutes:194,zone:"D"},"la-union":{name:"La Unión",capital:"La Unión",km:223.1,minutes:206,zone:"D"}};function ir(t){var e;return((e=Ie[t])==null?void 0:e.zone)??null}function rr(t){var e;return((e=Ie[t])==null?void 0:e.km)??null}function Wn(t){var e;return((e=Vt[t])==null?void 0:e.flete)??null}const re={ink:"#0b1118",brand:"#2463d0",blueLight:"#4d8df5",cyan:"#7cc4ff",amber:"#e09a3e",stone:"#e9e6e1"},Se="'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif",wo="'Archivo', 'Inter', system-ui, sans-serif",On="'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",Ra=100,$t=2.4,Tt=.1,Re=$t+Tt,oa=.11,aa=t=>{var e;return(e=Vt[t])!=null&&e.flete?`$${Vt[t].flete}`:"Cotizar"},Ae=(t,e,i)=>Math.min(i,Math.max(e,t)),bo=t=>1-Math.pow(1-Ae(t,0,1),3),Gt=t=>(t=Ae(t,0,1),t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2),zt={blending:ni,blendEquation:ti,blendSrc:oo,blendDst:oo,blendSrcAlpha:ei,blendDstAlpha:oo},Le=(t,e,i,a)=>t+(e-t)*(1-Math.exp(-i*a)),ia="svm-styles-v1";function Oa(){if(document.getElementById(ia))return;const t=document.createElement("style");t.id=ia,t.textContent=`
.svm-root{position:absolute;inset:0;overflow:hidden;font-family:${Se};-webkit-font-smoothing:antialiased;color:#fff;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
.svm-root canvas{position:absolute;inset:0;width:100%;height:100%;display:block;outline:none;touch-action:pan-y}
.svm-root.svm-hot canvas{cursor:pointer}
.svm-layer{position:absolute;inset:0;pointer-events:none;contain:layout style}
.svm-lbl{position:absolute;left:0;top:0;white-space:nowrap;will-change:transform,opacity;transition:opacity .35s ease;opacity:0}
.svm-lbl.svm-on{opacity:1}
.svm-dept{font:600 9.5px/1 ${Se};letter-spacing:.16em;text-transform:uppercase;color:rgba(255,255,255,.42);text-shadow:0 1px 6px rgba(5,10,16,.9)}
.svm-dept.svm-strong{color:rgba(255,255,255,.88)}
.svm-dest{font:500 11px/1 ${Se};color:rgba(255,255,255,.78);text-shadow:0 1px 8px rgba(5,10,16,.95);padding-left:2px}
.svm-dest.svm-hl{color:#fff}
.svm-q{display:flex;align-items:center;gap:8px;padding:7px 11px 7px 9px;border-radius:999px;background:rgba(11,17,24,.78);border:1px solid rgba(224,154,62,.45);box-shadow:0 8px 28px rgba(0,0,0,.45),0 0 0 4px rgba(224,154,62,.06);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);font:500 12px/1 ${Se};color:rgba(255,255,255,.72)}
.svm-q b{font:700 12.5px/1 ${wo};color:#fff;letter-spacing:.01em}
.svm-q i{width:8px;height:8px;border-radius:50%;background:${re.amber};box-shadow:0 0 0 3px rgba(224,154,62,.25),0 0 12px ${re.amber};flex:none;animation:svm-blink 2.2s ease-in-out infinite}
.svm-anchor{display:flex;align-items:center;gap:7px;padding:5px 9px 5px 6px;border-radius:8px;background:rgba(11,17,24,.72);border:1px solid rgba(255,255,255,.12);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);font:600 11px/1 ${Se};color:#fff}
.svm-anchor em{font-style:normal;font:700 8.5px/1 ${Se};letter-spacing:.14em;text-transform:uppercase;color:${re.ink};background:${re.amber};padding:4px 5px;border-radius:4px}
@keyframes svm-blink{0%,100%{box-shadow:0 0 0 3px rgba(224,154,62,.25),0 0 12px ${re.amber}}50%{box-shadow:0 0 0 6px rgba(224,154,62,.08),0 0 18px ${re.amber}}}
.svm-pop{position:absolute;left:0;top:0;pointer-events:none;opacity:0;transform:translate3d(-9999px,0,0);transition:opacity .18s ease;will-change:transform,opacity;z-index:5}
.svm-pop.svm-on{opacity:1}
.svm-card{min-width:228px;max-width:270px;padding:14px 15px 13px;border-radius:14px;background:linear-gradient(180deg,rgba(20,32,46,.92),rgba(11,17,24,.92));border:1px solid rgba(255,255,255,.1);box-shadow:0 18px 50px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.06);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}
.svm-k{font:600 9.5px/1 ${Se};letter-spacing:.16em;text-transform:uppercase;color:rgba(255,255,255,.5);display:flex;align-items:center;gap:7px}
.svm-t{font:700 17px/1.15 ${wo};color:#fff;margin-top:8px;letter-spacing:-.005em}
.svm-sub{font:500 11.5px/1.3 ${Se};color:${re.amber};margin-top:4px}
.svm-grid{display:grid;grid-template-columns:repeat(3,auto);gap:10px 16px;margin-top:12px;padding-top:11px;border-top:1px solid rgba(255,255,255,.08)}
.svm-grid span{display:block;font:500 9.5px/1 ${Se};letter-spacing:.08em;text-transform:uppercase;color:rgba(255,255,255,.45);margin-bottom:6px}
.svm-grid b{font:600 14px/1 ${On};color:#fff;letter-spacing:-.02em}
.svm-grid b.svm-amber{color:${re.amber}}
.svm-chip{display:inline-flex;align-items:center;justify-content:center;font:700 9px/1 ${Se};letter-spacing:.12em;text-transform:uppercase;padding:4px 6px;border-radius:5px;color:#fff;background:rgba(77,141,245,.22);border:1px solid rgba(124,196,255,.35)}
.svm-chip.z-A{background:rgba(36,99,208,.55);border-color:rgba(124,196,255,.6)}
.svm-chip.z-B{background:rgba(36,99,208,.35)}
.svm-chip.z-C{background:rgba(77,141,245,.16)}
.svm-chip.z-D{background:rgba(224,154,62,.16);border-color:rgba(224,154,62,.45);color:#f3c88d}
.svm-tip{padding:10px 12px 10px;border-radius:11px;background:rgba(11,17,24,.88);border:1px solid rgba(255,255,255,.1);box-shadow:0 12px 34px rgba(0,0,0,.5);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);min-width:170px}
.svm-tip .svm-t{font-size:14.5px;margin-top:6px}
.svm-row{display:flex;align-items:center;gap:8px;margin-top:8px;font:500 11.5px/1 ${Se};color:rgba(255,255,255,.6)}
.svm-mono{font-family:${On};color:#fff;font-size:12px}
.svm-row .svm-amber{color:${re.amber};font-family:${On};font-size:12px}
.svm-hint{margin-top:8px;font:500 10.5px/1 ${Se};color:rgba(124,196,255,.85)}
@media (max-width:640px){.svm-card{min-width:200px;padding:12px 13px}.svm-t{font-size:15px}.svm-grid b{font-size:13px}.svm-q{font-size:11px;padding:6px 9px 6px 8px}.svm-q b{font-size:11.5px}}
@media (prefers-reduced-motion:reduce){.svm-q i{animation:none}.svm-lbl,.svm-pop{transition:none}}
`,document.head.appendChild(t)}function Ia(t){const e=[];for(const r of t){const p=e[e.length-1];(!p||Math.hypot(r[0]-p[0],r[1]-p[1])>1e-4)&&e.push(r)}const i=e[0],a=e[e.length-1];return e.length>1&&Math.hypot(i[0]-a[0],i[1]-a[1])<1e-4&&e.pop(),e}function Lo(t){let e=0;for(let i=0,a=t.length;i<a;i++){const r=t[i],p=t[(i+1)%a];e+=r[0]*p[1]-p[0]*r[1]}return e/2}function Fn(t,e){const i=t.length,a=Lo(t)>0?1:-1,r=new Array(i);for(let p=0;p<i;p++){const v=t[(p-1+i)%i],f=t[p],w=t[(p+1)%i];let g=f[0]-v[0],s=f[1]-v[1],d=w[0]-f[0],m=w[1]-f[1];const E=Math.hypot(g,s)||1,T=Math.hypot(d,m)||1;g/=E,s/=E,d/=T,m/=T;const U=-s*a,O=g*a,W=-m*a,L=d*a;let P=U+W,A=O+L;const n=Math.hypot(P,A);n<1e-6?(P=U,A=O):(P/=n,A/=n);const B=Math.max(P*U+A*O,.4),_=e/B;r[p]=[f[0]+P*_,f[1]+A*_]}return r}function Ua(t){let e=0,i=0,a=0;for(let r=0,p=t.length;r<p;r++){const v=t[r],f=t[(r+1)%p],w=v[0]*f[1]-f[0]*v[1];e+=w,i+=(v[0]+f[0])*w,a+=(v[1]+f[1])*w}return e/=2,[i/(6*e),a/(6*e)]}function $a(t,e){const i=t.length,a=new Float32Array(i);for(let m=1;m<i;m++)a[m]=a[m-1]+Math.hypot(t[m][0]-t[m-1][0],t[m][1]-t[m-1][1]);const r=a[i-1]||1,p=e/2,v=new Float32Array(i*2*3),f=new Float32Array(i*2),w=new Float32Array(i*2),g=new Float32Array(i*2);for(let m=0;m<i;m++){const E=t[m],T=t[Math.max(0,m-1)],U=t[Math.min(i-1,m+1)];let O=0,W=0;const L=(n,B)=>{const _=B[0]-n[0],N=B[1]-n[1],q=Math.hypot(_,N)||1;return[-N/q,_/q]};if(m>0){const n=L(T,E);O+=n[0],W+=n[1]}if(m<i-1){const n=L(E,U);O+=n[0],W+=n[1]}let P=Math.hypot(O,W)||1;O/=P,W/=P;let A=1;if(m>0&&m<i-1){const n=L(E,U);A=1/Math.max(.55,O*n[0]+W*n[1])}for(let n=0;n<2;n++){const B=n===0?-1:1,_=m*2+n;v[_*3]=E[0]+O*p*A*B,v[_*3+1]=0,v[_*3+2]=E[1]+W*p*A*B,f[_]=a[m]/r,w[_]=B,g[_]=a[m]}}const s=[];for(let m=0;m<i-1;m++){const E=m*2,T=E+1,U=E+2,O=E+3;s.push(E,U,T,T,U,O)}const d=new Sa;return d.setAttribute("position",new Sn(v,3)),d.setAttribute("aT",new Sn(f,1)),d.setAttribute("aSide",new Sn(w,1)),d.setAttribute("aD",new Sn(g,1)),d.setIndex(s),{geometry:d,cum:a,total:r}}function ra(t){const e=[],i=[],a=[];for(const{geo:p,color:v}of t){const f=p.index?p.toNonIndexed():p,w=new pe(v),g=f.attributes.position.array,s=f.attributes.normal.array;for(let d=0;d<g.length;d++)e.push(g[d]),i.push(s[d]);for(let d=0;d<g.length/3;d++)a.push(w.r,w.g,w.b);f.dispose(),f!==p&&p.dispose()}const r=new Sa;return r.setAttribute("position",new ln(e,3)),r.setAttribute("normal",new ln(i,3)),r.setAttribute("color",new ln(a,3)),r}function it(t,e,i,a,r,p){const v=new pa(t,e,i);return v.translate(a,r,p),v}const Gi={chassis:"#2a3542",cab:re.stone,glass:"#8fd0ff",roof:"#ffffff",bedFloor:"#b46f22",bedSide:re.amber,bedBack:"#c9852f",bedFront:"#d38d34",wheel:"#0d1117",load:"#cfc7b8"};function Ba(t=Gi){const e=[{geo:it(1,.1,.36,0,.13,0),color:t.chassis},{geo:it(.27,.27,.37,.36,.32,0),color:t.cab},{geo:it(.03,.12,.31,.5,.36,0),color:t.glass},{geo:it(.2,.05,.38,.37,.47,0),color:t.roof},{geo:it(.62,.05,.4,-.15,.2,0),color:t.bedFloor},{geo:it(.62,.22,.04,-.15,.32,.18),color:t.bedSide},{geo:it(.62,.22,.04,-.15,.32,-.18),color:t.bedSide},{geo:it(.04,.22,.4,-.45,.32,0),color:t.bedBack},{geo:it(.05,.28,.4,.15,.35,0),color:t.bedFront}];for(const r of[.33,-.12,-.33])for(const p of[.17,-.17]){const v=new un(.085,.085,.07,10);v.rotateX(Math.PI/2),v.translate(r,.085,p),e.push({geo:v,color:t.wheel})}const i=new un(0,.26,.16,6,1);i.scale(1.25,1,.7),i.translate(-.15,.48,0);const a=ra([{geo:i,color:t.load}]);return{body:ra(e),load:a}}const Wa=`
attribute float aT; attribute float aSide; attribute float aD;
varying float vT; varying float vSide; varying float vD;
void main(){ vT=aT; vSide=aSide; vD=aD; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,qi=`
uniform float uTime; uniform float uDraw; uniform float uOpacity; uniform float uHl; uniform float uMotion; uniform float uLen; uniform float uPhase;
uniform vec3 uCol; uniform vec3 uPulse;
varying float vT; varying float vSide; varying float vD;
void main(){
  if (vT > uDraw) discard;
  float s = abs(vSide);
  float cw = mix(0.34, 0.5, uHl);
  float core = 1.0 - smoothstep(cw*0.55, cw, s);
  float glow = exp(-s*s*mix(5.0, 3.0, uHl));
  float p = fract(vD/7.0 - uTime*0.42 + uPhase);
  float pulse = pow(p, 14.0) * uMotion;
  float head = uDraw < 0.999 ? exp(-max(uDraw - vT, 0.0)*uLen*0.9) : 0.0;
  float start = smoothstep(0.0, 1.2, vD); // se funde al salir de la cantera
  vec3 col = uCol*(core*0.62 + glow*0.14)*(1.0+uHl*1.1)
           + uPulse*pulse*(core*1.5 + glow*0.5)
           + vec3(1.0,0.86,0.62)*head*(core*1.8+glow*0.8);
  gl_FragColor = vec4(col*uOpacity*mix(0.35,1.0,start), 1.0);
}`,Ft="varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",ji=`
uniform float uTime; uniform float uSpeed; uniform float uPhase; uniform vec3 uCol; uniform float uOpacity; uniform float uCount; uniform float uCore;
varying vec2 vUv;
void main(){
  float d = length(vUv-0.5)*2.0;
  float a = 0.0;
  for (int i=0;i<3;i++){
    if (float(i) >= uCount) break;
    float r = fract(uTime*uSpeed + uPhase + float(i)/uCount);
    float w = 0.035 + r*0.03;
    a += (1.0 - smoothstep(0.0, w, abs(d - r))) * pow(1.0 - r, 1.6);
  }
  a += exp(-d*d*28.0)*uCore;
  a *= 1.0 - smoothstep(0.92, 1.0, d);
  gl_FragColor = vec4(uCol*a*uOpacity, 1.0);
}`,lo=`
uniform vec3 uCol; uniform float uOpacity; uniform float uPow; varying vec2 vUv;
void main(){ float d = length(vUv-0.5)*2.0; float a = pow(max(1.0-d,0.0), uPow); gl_FragColor = vec4(uCol*a*uOpacity,1.0); }`,Vi=`
uniform vec3 uCol; uniform float uOpacity; uniform float uTime; varying vec2 vUv;
void main(){
  float a = pow(1.0 - vUv.y, 2.2);
  float flick = 0.85 + 0.15*sin(uTime*3.0 + vUv.y*14.0);
  float edge = 1.0 - abs(vUv.x*2.0-1.0);
  gl_FragColor = vec4(uCol*a*flick*uOpacity*(0.35+0.65*edge),1.0);
}`,Fa="varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.0); }",Zi="varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.0); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }",Xi=`
uniform float uOpacity; uniform vec3 uCol; varying vec3 vW;
void main(){
  vec2 g = vW.xz/5.0; vec2 f = abs(fract(g-0.5)-0.5)/fwidth(g);
  float line = 1.0 - min(min(f.x,f.y),1.0);
  vec2 G = vW.xz/25.0; vec2 F = abs(fract(G-0.5)-0.5)/fwidth(G);
  float major = 1.0 - min(min(F.x,F.y),1.0);
  float fade = exp(-length(vW.xz*vec2(0.85,1.25))/52.0);
  gl_FragColor = vec4(uCol*(line*0.35+major*0.6)*fade*uOpacity,1.0);
}`;function sr(t,e={}){var on,an;const i={mode:"routes",intro:!0,labels:!0,geoUrl:new URL("data/sv-departamentos.geojson",document.baseURI).href,routesUrl:new URL("data/rutas.json",document.baseURI).href,...e},a=i.mode==="select"?"select":"routes";if(i.theme==="light"&&a==="routes")return or(t,i);const r=((on=window.matchMedia)==null?void 0:on.call(window,"(prefers-reduced-motion: reduce)").matches)??!1,p=((an=window.matchMedia)==null?void 0:an.call(window,"(max-width: 760px), (pointer: coarse)").matches)??!1,v=!r;if(Oa(),!Ha())return Na(t,i,a);getComputedStyle(t).position==="static"&&(t.style.position="relative");const f=document.createElement("div");f.className="svm-root svm-mode-"+a;const w=document.createElement("div");w.className="svm-layer";const g=document.createElement("div");g.className="svm-pop",w.appendChild(g);const s=new ma({antialias:!0,alpha:!0,powerPreference:"high-performance"});s.setClearColor(0,0),s.outputColorSpace=cn,s.toneMapping=Qa,s.toneMappingExposure=1.05,s.shadowMap.enabled=!0,s.shadowMap.type=Ya;const d=1.5;s.setPixelRatio(Math.min(window.devicePixelRatio||1,d)),f.appendChild(s.domElement),f.appendChild(w),t.appendChild(f),s.domElement.setAttribute("aria-label",a==="routes"?"Mapa 3D de rutas de entrega de Cantera JOB en El Salvador":"Mapa de El Salvador para seleccionar departamento"),s.domElement.setAttribute("role","img");const m=new Eo,E=new ha(s),T=E.fromScene(new za,.04).texture;m.environment=T;const U=new va(a==="routes"?26:24,1,1,2e3);m.add(new ga(13624319,725272,.3));const O=new kn(16777215,1.35);O.position.set(-38,90,-30),O.castShadow=!0,O.shadow.mapSize.set(p?1024:2048,p?1024:2048),Object.assign(O.shadow.camera,{left:-64,right:64,top:44,bottom:-44,near:10,far:220}),O.shadow.bias=-6e-4,O.shadow.normalBias=.03,O.shadow.radius=4,m.add(O);const W=new kn(8176895,.9);W.position.set(30,25,-70),m.add(W);const L=new kn(16769727,.35);L.position.set(40,30,60),m.add(L);const P=new ht;m.add(P);const A={uTime:{value:0},uQ:{value:new Ht},uMotion:{value:v?1:0}},n={ready:!1,destroyed:!1,visible:!1,tabVisible:!document.hidden,raf:0,last:0,time:0,introDone:!1,introT:-1,deptIntroT:-1,focus:null,hoverDept:null,hoverRoute:null,selected:null,pointer:{x:0,y:0,nx:0,ny:0,inside:!1,dirty:!1,touch:!1},parallax:{x:0,y:0},size:{w:1,h:1},statsKey:"",statsT:0,pending:[]},B=new Map,_=[],N=[],q=[];let V=null,j=null,le=null;const oe={},Q=[];let C=null,X=null,te=[0,0];const ce=new wa,J=new se,Pe=new Mo,me=new ba,ze=new se,ie=new se(0,1,0),xe=(h,z)=>{const x=X([h,z]);return[x[0]-te[0],x[1]-te[1]]},$e=a==="routes"?["#2c6ce2","#22529f","#1d4177","#19335b","#162a45"]:["#1f3a5a","#1d3654","#1b324e","#1a2f49","#192c45"];function st(h){var x;if(h==="la-libertad")return 0;const z=((x=Ie[h])==null?void 0:x.km)??999;return z<50?1:z<60?2:z<110?3:4}function qn(h){const z=new Ve({color:h,roughness:.7,metalness:.05,envMapIntensity:.22}),x={value:0},I={value:0},G={value:0};return z.userData={uHl:x,uSel:I,uDim:G,base:new pe(h)},z.onBeforeCompile=o=>{o.uniforms.uTime=A.uTime,o.uniforms.uQ=A.uQ,o.uniforms.uMotion=A.uMotion,o.uniforms.uHl=z.userData.uHl,o.uniforms.uSel=z.userData.uSel,o.uniforms.uDim=z.userData.uDim,o.uniforms.uSonar={value:a==="routes"?1:.35},o.vertexShader=o.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vWPos;`).replace("#include <project_vertex>",`#include <project_vertex>
vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`),o.fragmentShader=o.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vWPos; uniform float uTime; uniform vec2 uQ; uniform float uMotion; uniform float uHl; uniform float uSel; uniform float uDim; uniform float uSonar;`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
          vec2 g = vWPos.xz;
          vec2 cell = fract(g / 1.25) - 0.5;
          float dotm = 1.0 - smoothstep(0.045, 0.1, length(cell));
          float dq = length(g - uQ);
          float heat = exp(-dq / 13.0);
          float w = fract(dq / 30.0 - uTime * 0.09);
          float sonar = pow(w, 160.0) * 0.8 * exp(-dq / 40.0) * uSonar * uMotion;
          vec3 glowC = vec3(0.30, 0.56, 1.0);
          totalEmissiveRadiance += glowC * (heat * 0.10 + sonar * 0.22) * (1.0 - uDim * 0.8);
          totalEmissiveRadiance += vec3(0.75, 0.88, 1.0) * dotm * (0.05 + uHl * 0.04) * (1.0 - uDim * 0.7);
          totalEmissiveRadiance += glowC * uHl * 0.07 + vec3(0.08, 0.26, 0.80) * uSel * 0.2;`)},z.customProgramCacheKey=()=>"svm-cap-"+a,z}function Dt(h){const z=new pe(h).multiplyScalar(.42),x=new Ve({color:z,roughness:.55,metalness:.15,envMapIntensity:.35}),I={value:0},G={value:0};return x.userData={uHl:I,uSel:G,base:z.clone()},x.onBeforeCompile=o=>{o.uniforms.uHl=I,o.uniforms.uSel=G,o.vertexShader=o.vertexShader.replace("#include <common>",`#include <common>
varying float vLy;`).replace("#include <project_vertex>",`#include <project_vertex>
vLy = position.y;`),o.fragmentShader=o.fragmentShader.replace("#include <common>",`#include <common>
varying float vLy; uniform float uHl; uniform float uSel;`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
          float topF = smoothstep(${($t*.35).toFixed(3)}, ${($t+Tt).toFixed(3)}, vLy);
          totalEmissiveRadiance += vec3(0.24,0.5,1.0) * topF * (0.08 + uHl*0.22 + uSel*0.45);`)},x.customProgramCacheKey=()=>"svm-side",x}function jn(h,z){var R;const x=[];for(const y of h.features){const u=y.geometry.type==="Polygon"?[y.geometry.coordinates]:y.geometry.coordinates;for(const k of u)for(const D of k[0])x.push(D)}X=Ao().fitWidth(Ra,{type:"MultiPoint",coordinates:x});let I=1e9,G=-1e9,o=1e9,l=-1e9;for(const y of x){const u=X(y);I=Math.min(I,u[0]),G=Math.max(G,u[0]),o=Math.min(o,u[1]),l=Math.max(l,u[1])}te=[(I+G)/2,(o+l)/2],C={minX:I-te[0],maxX:G-te[0],minZ:o-te[1],maxZ:l-te[1]};const c=xe(z.origin.lon,z.origin.lat);A.uQ.value.set(c[0],c[1]);for(const y of h.features){const u=y.properties.id,k=y.properties.name||((R=Ie[u])==null?void 0:R.name)||u,D=st(u),b=$e[D],M=qn(b),$=Dt(b),Z=new Nn({color:new pe(re.cyan),linewidth:p?.9:1.1,transparent:!0,opacity:a==="routes"?.38:.3,depthWrite:!1}),K=new ht;K.userData.id=u;const H=[],F=y.geometry.type==="Polygon"?[y.geometry.coordinates]:y.geometry.coordinates;let ee=0,Y=[0,0];for(const Ee of F){const be=Ia(Ee[0].map(Be=>xe(Be[0],Be[1])));if(be.length<3)continue;const _e=Math.abs(Lo(be)),ke=_e<3,ft=ke?oa*.35:oa,Oe=Fn(be.map(Be=>[Be[0],-Be[1]]),ft),dt=new ya(Oe.map(Be=>new Ht(Be[0],Be[1]))),pt=new xa(dt,ke?{depth:$t,bevelEnabled:!1,curveSegments:1}:{depth:$t,bevelEnabled:!0,bevelThickness:Tt,bevelSize:Tt,bevelOffset:-Tt,bevelSegments:2,curveSegments:1});ke&&pt.translate(0,0,Tt*0),pt.rotateX(-Math.PI/2),Q.push(pt);const St=new ae(pt,[M,$]);St.castShadow=!0,St.receiveShadow=!0,St.userData.id=u,K.add(St),H.push(St);const bn=ke?Oe:Fn(Oe,Tt),Mt=(ke?$t:Re)+.035,It=[];for(const Be of bn.concat([bn[0]]))It.push(Be[0],Mt,-Be[1]);const mt=new zo;mt.setPositions(It),Q.push(mt);const Et=new Ea(mt,Z);Et.computeLineDistances(),Et.renderOrder=1,K.add(Et),_e>ee&&(ee=_e,Y=Ua(be))}const ue={"la-libertad":[.6,2.2],"san-salvador":[.4,-.6],"la-union":[-1.2,-.6],usulutan:[0,-1.2],"la-paz":[0,.5]};ue[u]&&(Y[0]+=ue[u][0],Y[1]+=ue[u][1]),P.add(K),Q.push(M,$,Z);const de={id:u,name:k,group:K,capMat:M,sideMat:$,edgeMat:Z,meshes:H,tier:D,lift:0,liftT:0,grow:1,labelPt:Y};B.set(u,de),i.labels&&Pt({kind:"dept",id:u,html:k,pos:new se(Y[0],Re+.2,Y[1]),prio:a==="select"?60:20})}[...B.values()].sort((y,u)=>Math.hypot(y.labelPt[0]-c[0],y.labelPt[1]-c[1])-Math.hypot(u.labelPt[0]-c[0],u.labelPt[1]-c[1])).forEach((y,u)=>{y.growDelay=u*.07}),At(),Zn(c,z.origin),a==="routes"&&(Xn(z),v&&Lt())}function At(){const h=new ae(new rt(260,180),new Ja({opacity:.55,depthWrite:!1}));h.rotation.x=-Math.PI/2,h.position.y=-.12,h.receiveShadow=!0,h.renderOrder=-2,P.add(h),Q.push(h.geometry,h.material);const z=new He({vertexShader:Zi,fragmentShader:Xi,transparent:!0,depthWrite:!1,...zt,uniforms:{uOpacity:{value:a==="routes"?.16:.1},uCol:{value:new pe(re.cyan)}}}),x=new ae(new rt(260,180),z);x.rotation.x=-Math.PI/2,x.position.y=-.16,x.renderOrder=-3,P.add(x),Q.push(x.geometry,z);const I=new ae(new rt(150,95),new He({vertexShader:Ft,fragmentShader:lo,transparent:!0,depthWrite:!1,...zt,uniforms:{uCol:{value:new pe("#1f5fd0")},uOpacity:{value:.22},uPow:{value:2.2}}}));I.rotation.x=-Math.PI/2,I.position.y=-.2,I.renderOrder=-4,P.add(I),Q.push(I.geometry,I.material)}function Vn(h,z,x,I){const G=new ae(new rt(h,h),new He({vertexShader:Ft,fragmentShader:lo,transparent:!0,depthWrite:!1,depthTest:!1,...zt,uniforms:{uCol:{value:new pe(z)},uOpacity:{value:x},uPow:{value:I}}}));return G.rotation.x=-Math.PI/2,Q.push(G.geometry,G.material),G}function mn(h,z,x,I,G,o,l=0){const c=new ae(new rt(h,h),new He({vertexShader:Ft,fragmentShader:ji,transparent:!0,depthWrite:!1,depthTest:!1,...zt,uniforms:{uTime:A.uTime,uSpeed:{value:I},uPhase:{value:l},uCol:{value:new pe(z)},uOpacity:{value:x},uCount:{value:G},uCore:{value:o}}}));return c.rotation.x=-Math.PI/2,Q.push(c.geometry,c.material),c}function Zn(h,z){const x=new ht;x.position.set(h[0],Re,h[1]);const I=Vn(a==="routes"?9:6,re.amber,.38,2.8);I.position.y=.06,I.renderOrder=4,x.add(I);const G=mn(a==="routes"?13:8,re.amber,v?1:.6,v?.32:0,3,.9);G.position.y=.08,G.renderOrder=4,x.add(G);const o=new un(.62,.78,.55,6);o.translate(0,.28,0);const l=new Ve({color:re.amber,emissive:new pe(re.amber),emissiveIntensity:.65,roughness:.35,metalness:.2}),c=new ae(o,l);c.castShadow=!0,x.add(c);const S=new un(.34,.5,.3,6);S.translate(0,.7,0);const R=new ae(S,new Ve({color:"#fff4e2",emissive:new pe("#ffcf8a"),emissiveIntensity:.9,roughness:.3}));x.add(R);const y=a==="routes"?9:5,u=new un(.42,.42,y,24,1,!0);u.translate(0,y/2+.3,0);const k=new He({vertexShader:Ft,fragmentShader:Vi,transparent:!0,depthWrite:!1,...zt,side:fo,uniforms:{uCol:{value:new pe(re.amber)},uOpacity:{value:.75},uTime:A.uTime}}),D=new ae(u,k);D.renderOrder=5,x.add(D),Q.push(o,l,S,R.material,u,k),P.add(x),Object.assign(oe,{group:x,hex:c,beam:D,beamM:k,rings:G,glow:I,pos:h}),Pt({kind:"quarry",html:'<div class="svm-q"><i></i><b>Cantera JOB</b><span>· Ciudad Arce</span></div>',pos:new se(h[0],Re+(a==="routes"?2.4:1.6),h[1]),prio:1e3,anchor:"topleft"})}function Xn(h){[...h.routes].sort((x,I)=>x.km-I.km).forEach((x,I)=>{const G=x.coordinates.map(ee=>xe(ee[0],ee[1])),{geometry:o,cum:l,total:c}=$a(G,p?1.15:.95),S=new He({vertexShader:Wa,fragmentShader:qi,transparent:!0,depthWrite:!1,depthTest:!1,...zt,side:fo,uniforms:{uTime:A.uTime,uMotion:A.uMotion,uDraw:{value:v?0:1},uOpacity:{value:1},uHl:{value:0},uLen:{value:c},uPhase:{value:I*.137%1},uCol:{value:new pe(x.anchor?"#9fd4ff":re.blueLight)},uPulse:{value:new pe(re.amber)}}}),R=new ae(o,S);R.position.y=Re+.06,R.renderOrder=2,P.add(R),Q.push(o,S);const y=xe(x.dest[0],x.dest[1]),u=G[G.length-1],k=[u[0],u[1]],D=new ht;D.position.set(k[0],Re,k[1]);const b=mn(x.anchor?5:3.2,x.anchor?re.amber:re.cyan,x.anchor?.9:.55,v?x.anchor?.38:.22:0,x.anchor?2:1,.8,I*.31%1);b.position.y=.07,b.renderOrder=3,D.add(b);const M=new oi(x.anchor?.3:.2,16,12);M.translate(0,.32,0);const $=new Wt({color:x.anchor?"#ffd9a3":"#e6f4ff"}),Z=new ae(M,$);D.add(Z),Q.push(M,$),P.add(D);const K=.9+I*.17,H=.55+1.1*Math.sqrt(c/70),F={data:x,mesh:R,mat:S,pts:G,cum:l,total:c,pin:D,pinRing:b,dot:Z,startAt:K,drawDur:H,opacity:1,hl:0,drawn:!v,dest:y};_.push(F),i.labels&&(F.label=Pt({kind:"dest",id:x.id,html:x.anchor?'<div class="svm-anchor"><em>Cliente ancla</em>Condado Quetzal</div>':x.name,pos:new se(k[0],Re+(x.anchor?.8:.5),k[1]),prio:x.anchor?500:x.zone==="D"&&x.km>60?40:10,anchor:x.anchor?"topright":"right",route:F}))})}function Lt(){const h=i.trucks??(p?12:30),z=_.map(D=>D),x=_.find(D=>D.data.anchor),I=[];x&&I.push(x,x);const G=[..._].sort((D,b)=>b.total-D.total);let o=0;for(;z.length+I.length<h;)I.push(G[o%Math.min(8,G.length)]),o++;const l=z.concat(I).slice(0,h),c=Ba();Q.push(c.body,c.load);const S=new Ve({vertexColors:!0,roughness:.45,metalness:.15,emissive:new pe("#1a1408"),envMapIntensity:.9}),R=new Ve({vertexColors:!0,roughness:.9,metalness:0});V=new Nt(c.body,S,l.length),j=new Nt(c.load,R,l.length),V.castShadow=!p,V.renderOrder=6,j.renderOrder=6,V.frustumCulled=!1,j.frustumCulled=!1;const y=new rt(1,1);y.rotateX(-Math.PI/2);const u=new He({vertexShader:Fa,fragmentShader:lo,transparent:!0,depthWrite:!1,depthTest:!1,...zt,uniforms:{uCol:{value:new pe(re.amber)},uOpacity:{value:.75},uPow:{value:2.6}}});le=new Nt(y,u,l.length),le.renderOrder=5,le.frustumCulled=!1,Q.push(S,R,y,u),P.add(le,V,j);const k=new Map;l.forEach((D,b)=>{const M=k.get(D)||0;k.set(D,M+1);const $=Ae(D.total/4.2,3.2,17),Z=1.1,K=2*$+2*Z;q.push({r:D,oneWay:$,pause:Z,period:K,offset:(M*.37+b*.618%1)*K,vis:0,moving:!1,yaw:0})})}function Pt(h){var I;const z=document.createElement("div");z.className="svm-lbl "+(h.kind==="dept"?"svm-dept":h.kind==="dest"&&!((I=h.route)!=null&&I.data.anchor)?"svm-dest":""),z.innerHTML=h.html,w.insertBefore(z,g);const x={...h,el:z,w:0,h:0,x:-1e4,y:-1e4,on:!1,force:!1,hide:!1};return N.push(x),x}function Qn(){const{w:h,h:z}=n.size,x=[],I=o=>o.prio+(o.force?2e3:0)+(n.focus&&o.route&&o.route.data.zone===n.focus?100:0),G=N.slice().sort((o,l)=>I(l)-I(o));for(const o of G){o.w||(o.w=o.el.offsetWidth,o.h=o.el.offsetHeight);let l=!o.hide&&(n.introDone||!v||o.kind==="quarry"||o.kind==="dept");if(o.kind==="dept"){const u=B.get(o.id);u&&u.grow<.6&&(l=!1)}if(o.kind==="dest"&&o.route){o.route.drawn||(l=!1),o.route.opacity<.5&&(l=!1);const u=n.focus&&o.route.data.zone===n.focus;o.prio<=10&&!o.force&&!u&&(l=!1)}if(J.copy(o.pos),o.kind==="dept"){const u=B.get(o.id);J.y=(Re+.2)*((u==null?void 0:u.grow)??1)+((u==null?void 0:u.lift)??0)}J.project(U);let c=(J.x*.5+.5)*h,S=(-J.y*.5+.5)*z;o.anchor==="bottom"?(c-=o.w/2,S-=o.h):o.anchor==="topleft"?(c-=o.w-18,S-=o.h+6):o.anchor==="topright"?(c+=6,S-=o.h+4):o.anchor==="right"?(c+=9,S-=o.h/2):(c-=o.w/2,S-=o.h/2);const R=3,y=[c-R,S-R,c+o.w+R,S+o.h+R];if(l&&J.z<1){for(const u of x)if(y[0]<u[2]&&y[2]>u[0]&&y[1]<u[3]&&y[3]>u[1]){l=!1;break}(y[0]<0||y[2]>h||y[1]<0||y[3]>z)&&(l=o.kind==="quarry")}else l=!1;l&&x.push(y),(Math.abs(c-o.x)>.25||Math.abs(S-o.y)>.25)&&(o.x=c,o.y=S,o.el.style.transform=`translate3d(${c.toFixed(1)}px,${S.toFixed(1)}px,0)`),l!==o.on&&(o.on=l,o.el.classList.toggle("svm-on",l))}}const Me=a==="routes"?{polar:et.degToRad(p?36:40),az:et.degToRad(p?-8:-16),margin:p?.015:.03,shiftZ:0}:{polar:et.degToRad(24),az:et.degToRad(-6),margin:.03,shiftZ:0};let vt=150;const Ge=new se;function nt(h,z,x){U.position.set(Ge.x+x*Math.sin(h)*Math.sin(z),Ge.y+x*Math.cos(h),Ge.z+x*Math.sin(h)*Math.cos(z)),U.lookAt(Ge)}const hn={...Me};function ve(){if(!C)return;const h=U.aspect<1.1;Me.az=h?et.degToRad(a==="routes"?-26:-20):hn.az,Me.polar=h?et.degToRad(a==="routes"?44:34):hn.polar,Ge.set((C.minX+C.maxX)/2,0,(C.minZ+C.maxZ)/2+Me.shiftZ);const z=[];for(const o of[C.minX,C.maxX])for(const l of[C.minZ,C.maxZ])for(const c of[-.2,Re+1])z.push(new se(o,c,l));for(const o of B.values())for(const l of o.meshes){const c=l.geometry.attributes.position.array;for(let S=0;S<c.length;S+=111)z.push(new se(c[S],c[S+1]>.5?Re:0,c[S+2]))}const x=1-Me.margin*2,I=new se,G=new se;for(let o=0;o<3;o++){let l=10,c=1500;for(let $=0;$<36;$++){const Z=(l+c)/2;nt(Me.polar,Me.az,Z),U.updateMatrixWorld();let K=9,H=-9,F=9,ee=-9;for(const Y of z)J.copy(Y).project(U),K=Math.min(K,J.x),H=Math.max(H,J.x),F=Math.min(F,J.y),ee=Math.max(ee,J.y);(H-K)/2<=x&&(ee-F)/2<=x?c=Z:l=Z}vt=c,nt(Me.polar,Me.az,vt),U.updateMatrixWorld();let S=9,R=-9,y=9,u=-9;for(const $ of z)J.copy($).project(U),S=Math.min(S,J.x),R=Math.max(R,J.x),y=Math.min(y,J.y),u=Math.max(u,J.y);const k=(S+R)/2,D=(y+u)/2,b=Math.tan(et.degToRad(U.fov/2))*vt,M=b*U.aspect;I.setFromMatrixColumn(U.matrixWorld,0),I.y=0,I.normalize(),G.set(-Math.sin(Me.az),0,-Math.cos(Me.az)),Ge.addScaledVector(I,k*M),Ge.addScaledVector(G,D*b/Math.cos(Me.polar))}nt(Me.polar,Me.az,vt)}function ot(){const h=Math.max(1,t.clientWidth),z=Math.max(1,t.clientHeight);n.size={w:h,h:z},s.setPixelRatio(Math.min(window.devicePixelRatio||1,d)),s.setSize(h,z,!1),U.aspect=h/z,U.updateProjectionMatrix();for(const x of B.values())x.edgeMat.resolution.set(h,z);ve();for(const x of N)x.w=0;n.ready&&Jt(0)}function Ze(h){const z=s.domElement.getBoundingClientRect();n.pointer.x=h.clientX-z.left,n.pointer.y=h.clientY-z.top,n.pointer.nx=n.pointer.x/z.width*2-1,n.pointer.ny=-(n.pointer.y/z.height)*2+1,n.pointer.inside=!0,n.pointer.dirty=!0}const gt=h=>{n.pointer.touch=h.pointerType==="touch",!n.pointer.touch&&Ze(h)},vn=()=>{n.pointer.inside=!1,n.pointer.dirty=!0};let Xe=null;const Fe=h=>{Xe={x:h.clientX,y:h.clientY,t:performance.now()}},Zt=h=>{if(!Xe)return;const z=Math.hypot(h.clientX-Xe.x,h.clientY-Xe.y),x=performance.now()-Xe.t;Xe=null,!(z>10||x>600)&&(Ze(h),n.pointer.touch=h.pointerType==="touch",Xt(!0),a==="select"&&n.hoverDept&&_t(n.hoverDept,!0))},qe=s.domElement;qe.addEventListener("pointermove",gt),qe.addEventListener("pointerleave",vn),qe.addEventListener("pointerdown",Fe),qe.addEventListener("pointerup",Zt);function kt(h,z,x){return J.set(h,z,x).project(U),[(J.x*.5+.5)*n.size.w,(-J.y*.5+.5)*n.size.h]}function lt(h,z,x,I){const G=I[0]-x[0],o=I[1]-x[1],l=G*G+o*o||1,c=Ae(((h-x[0])*G+(z-x[1])*o)/l,0,1);return Math.hypot(h-x[0]-c*G,z-x[1]-c*o)}function Xt(h=!1){n.pointer.dirty=!1;let z=null,x=null;if(n.pointer.inside){const{x:I,y:G}=n.pointer;if(a==="routes"){let o=h?26:16;for(const l of _){if(!l.drawn||l.opacity<.4)continue;const c=kt(l.pts[l.pts.length-1][0],Re,l.pts[l.pts.length-1][1]),S=Math.hypot(c[0]-I,c[1]-G);S<o&&(o=S,z=l)}if(!z){let l=h?14:7;for(const c of _){if(!c.drawn||c.opacity<.4)continue;let S=null;for(let R=0;R<c.pts.length;R++){const y=kt(c.pts[R][0],Re,c.pts[R][1]);if(S){const u=lt(I,G,S,y);u<l&&(l=u,z=c)}S=y}}}}if(!z){ce.setFromCamera({x:n.pointer.nx,y:n.pointer.ny},U);const o=[];for(const c of B.values())o.push(...c.meshes);const l=ce.intersectObjects(o,!1)[0];l&&(x=l.object.userData.id)}}if(z!==n.hoverRoute||x!==n.hoverDept){n.hoverRoute=z,n.hoverDept=x,f.classList.toggle("svm-hot",!!(z||x));for(const I of N)I.kind==="dest"&&(I.force=!!z&&I.route===z,I.el.classList.toggle("svm-hl",I.force));for(const I of N)I.kind==="dept"&&I.el.classList.toggle("svm-strong",I.id===x||I.id===n.selected);Qt()}n.hoverDept&&!n.hoverRoute&&ct()}function Qt(){var h;if(n.hoverRoute){const z=n.hoverRoute.data,x=z.zone;g.innerHTML=`<div class="svm-card">
        <div class="svm-k"><span class="svm-chip z-${x}">Zona ${x}</span>Ruta desde Ciudad Arce</div>
        <div class="svm-t">${z.anchor?"Condado Quetzal":z.name}</div>
        ${z.anchor?'<div class="svm-sub">Quezaltepeque · desarrollo propio del grupo</div>':""}
        <div class="svm-grid">
          <div><span>Distancia</span><b>${z.km.toFixed(1)} km</b></div>
          <div><span>Tiempo</span><b>${z.minutes} min</b></div>
          <div><span>Flete/viaje</span><b class="svm-amber">${aa(x)}</b></div>
        </div></div>`,g.classList.add("svm-on"),ct()}else if(n.hoverDept){const z=Ie[n.hoverDept]||{},x=B.get(n.hoverDept),I=z.zone||"D";g.innerHTML=a==="routes"?`<div class="svm-tip"><div class="svm-k">Departamento</div><div class="svm-t">${(x==null?void 0:x.name)||""}</div>
            <div class="svm-row"><span class="svm-chip z-${I}">Zona ${I}</span><span class="svm-mono">~${Math.round(z.km)} km</span><span>a ${z.capital}</span></div>
            <div class="svm-row">Flete aprox. <span class="svm-amber">${aa(I)}${(h=Vt[I])!=null&&h.flete?" / viaje":""}</span></div></div>`:`<div class="svm-tip"><div class="svm-k">Departamento</div><div class="svm-t">${(x==null?void 0:x.name)||""}</div>
            <div class="svm-row"><span class="svm-chip z-${I}">Zona ${I}</span><span class="svm-mono">~${Math.round(z.km)} km</span></div>
            <div class="svm-hint">${n.selected===n.hoverDept?"Seleccionado":"Clic para seleccionar"}</div></div>`,g.classList.add("svm-on"),ct()}else g.classList.remove("svm-on")}function ct(){const{w:h,h:z}=n.size,x=g.offsetWidth,I=g.offsetHeight;let G,o;if(n.hoverRoute){const l=n.hoverRoute.pts[n.hoverRoute.pts.length-1],c=kt(l[0],Re+.5,l[1]);G=c[0]+18,o=c[1]-I-14,G+x>h-8&&(G=c[0]-x-18),o<8&&(o=c[1]+18)}else G=n.pointer.x+16,o=n.pointer.y+18,G+x>h-8&&(G=n.pointer.x-x-16),o+I>z-8&&(o=n.pointer.y-I-14);G=Ae(G,6,Math.max(6,h-x-6)),o=Ae(o,6,Math.max(6,z-I-6)),g.style.transform=`translate3d(${G.toFixed(1)}px,${o.toFixed(1)}px,0)`}function _t(h,z=!1){if(!n.ready){n.pending.push(()=>_t(h,z));return}if(!(h&&!B.has(h))){n.selected=h||null;for(const x of N)x.kind==="dept"&&x.el.classList.toggle("svm-strong",x.id===n.selected||x.id===n.hoverDept);if(n.hoverDept&&Qt(),z&&h&&typeof i.onSelect=="function"){const x=Ie[h];i.onSelect({id:h,name:B.get(h).name,km_from_quarry_approx:(x==null?void 0:x.km)??null,zone:(x==null?void 0:x.zone)??null,capital:(x==null?void 0:x.capital)??null,flete:Wn(x==null?void 0:x.zone)})}}}function ut(h){if(!n.ready){n.pending.push(()=>ut(h));return}n.focus=h&&Vt[h]?h:null}function Rt(){if(!n.ready){n.pending.push(()=>Rt());return}if(v){n.introT=0,n.introDone=!1;for(const h of _)h.drawn=!1,h.mat.uniforms.uDraw.value=0}}i.selected&&_t(i.selected);function yt(h){return!n.focus||h.data.zone===n.focus}function gn(h,z,x){const I=z*h.total,G=h.cum;let o=0,l=G.length-1;for(;l-o>1;){const R=o+l>>1;G[R]<=I?o=R:l=R}const c=G[l]-G[o]||1,S=(I-G[o])/c;return x[0]=h.pts[o][0]+(h.pts[l][0]-h.pts[o][0])*S,x[1]=h.pts[o][1]+(h.pts[l][1]-h.pts[o][1])*S,x}const at=[0,0],Yt=[0,0];function yn(h){n.time+=v?h:0,A.uTime.value=n.time;const z=n.time;if(n.deptIntroT>=0){n.deptIntroT+=h;for(const y of B.values())y.grow=.02+.98*bo((n.deptIntroT-y.growDelay)/1.1);n.deptIntroT>2.4&&(n.deptIntroT=-1)}if(n.introT>=0){n.introT+=h;let y=!0;for(const k of _){const D=Gt((n.introT-k.startAt)/k.drawDur);k.mat.uniforms.uDraw.value=D,D>=1?k.drawn=!0:y=!1}const u=bo((n.introT-.3)/.9);oe.group&&oe.group.scale.setScalar(Math.max(.001,u)),y&&n.introT>1&&(n.introT=-1,n.introDone=!0)}const x=a==="select";for(const y of B.values()){const u=y.id===n.hoverDept&&!n.hoverRoute,k=y.id===n.selected,D=k?.9:u?x?.6:.42:0;y.lift=r?D:Le(y.lift,D,10,h),y.group.position.y=y.lift,y.group.scale.y=y.grow;const b=y.capMat.userData,M=y.sideMat.userData;b.uHl.value=Le(b.uHl.value,u?1:0,12,h),b.uSel.value=Le(b.uSel.value,k?1:0,10,h),M.uHl.value=b.uHl.value,M.uSel.value=b.uSel.value;const $=x&&n.selected&&!k?1:0;b.uDim.value=Le(b.uDim.value,$,8,h);const Z=k?Kt:b.base;y.capMat.color.lerp(Z,1-Math.exp(-10*h)),$&&y.capMat.color.lerp(xn,(1-Math.exp(-6*h))*.6),y.edgeMat.opacity=Le(y.edgeMat.opacity,k?1:u?.95:$?.16:x?.3:.38,10,h),y.edgeMat.color.lerp(k||u?wn:Yn,1-Math.exp(-10*h))}let I=0,G=0;for(const y of _){const u=yt(y);u&&(I+=y.data.km,G++);const k=y===n.hoverRoute,D=u?n.hoverRoute&&!k?.3:1:.07;y.opacity=Le(y.opacity,D,8,h),y.hl=Le(y.hl,k?1:n.focus&&u?.35:0,10,h),y.mat.uniforms.uOpacity.value=y.opacity,y.mat.uniforms.uHl.value=y.hl;const M=(.001+(y.drawn?1:0)*(.55+.45*y.opacity))*(1+y.hl*.35);y.pin.scale.setScalar(M)}let o=0;if(V){const y=p?1.9:1.25;q.forEach((u,k)=>{const D=u.r,b=D.drawn&&yt(D)&&(!n.hoverRoute||n.hoverRoute===D)?1:D.drawn&&yt(D)?.35:0;u.vis=Le(u.vis,b,5,h);const M=((z+u.offset)%u.period+u.period)%u.period;let $,Z=!0,K=!0;M<u.oneWay?$=Gt(M/u.oneWay):M<u.oneWay+u.pause?($=1,K=!1):M<2*u.oneWay+u.pause?($=1-Gt((M-u.oneWay-u.pause)/u.oneWay),Z=!1):($=0,K=!1,Z=!0),gn(D,$,at);const H=.7/D.total;gn(D,Ae($+(Z?H:-H),0,1),Yt);let F=Yt[0]-at[0],ee=Yt[1]-at[1];if(Math.hypot(F,ee)>1e-4){let Ee=Math.atan2(-ee,F)-u.yaw;Ee=Math.atan2(Math.sin(Ee),Math.cos(Ee)),u.yaw+=Ee*(1-Math.exp(-14*h))}const Y=u.vis;D.drawn&&yt(D)&&K&&o++;const ue=y*Math.max(1e-4,Math.min(1,Y*1.4))*(.85+.15*Math.min(1,Y));me.setFromAxisAngle(ie,u.yaw),ze.setScalar(ue),J.set(at[0],Re+.06,at[1]),Pe.compose(J,me,ze),V.setMatrixAt(k,Pe),ze.setScalar(Z&&$<.999&&K||Z&&!K&&$===0?ue:1e-4),Pe.compose(J,me,ze),j.setMatrixAt(k,Pe),ze.set(3*y*Y,1,3*y*Y),J.y=Re+.07,Pe.compose(J,me,ze),le.setMatrixAt(k,Pe)}),V.instanceMatrix.needsUpdate=!0,j.instanceMatrix.needsUpdate=!0,le.instanceMatrix.needsUpdate=!0}const l=n.pointer.inside&&!n.pointer.touch&&v?n.pointer.nx:0,c=n.pointer.inside&&!n.pointer.touch&&v?n.pointer.ny:0;n.parallax.x=Le(n.parallax.x,l,2.2,h),n.parallax.y=Le(n.parallax.y,c,2.2,h);const S=v&&a==="routes"?Math.sin(z*.11)*.025:0,R=a==="routes"?1:.6;if(nt(Me.polar-n.parallax.y*.05*R,Me.az+n.parallax.x*.085*R+S,vt),n.statsT+=h,i.onStats&&n.statsT>.25){n.statsT=0;const y={routes:G,km:Math.round(I),trucksActive:o},u=`${y.routes}|${y.km}|${y.trucksActive}`;if(u!==n.statsKey){n.statsKey=u;try{i.onStats(y)}catch(k){console.warn(k)}}}}const Kt=new pe(re.brand),xn=new pe("#142233"),Yn=new pe(re.cyan),wn=new pe("#dff1ff");function Jt(h){yn(h),U.updateMatrixWorld(),n.pointer.dirty?Xt():n.hoverRoute&&ct(),s.render(m,U),Qn()}function en(h){if(n.raf=0,n.destroyed||!n.visible||!n.tabVisible)return;const z=Math.min(.05,n.last?(h-n.last)/1e3:.016);n.last=h,Jt(z),n.raf=requestAnimationFrame(en)}function Qe(){!n.raf&&n.ready&&n.visible&&n.tabVisible&&!n.destroyed&&(n.last=0,n.raf=requestAnimationFrame(en))}function xt(){n.raf&&cancelAnimationFrame(n.raf),n.raf=0}function Kn(){if(!(n.introDone||n.introT>=0)){if(!v||i.intro===!1){for(const h of B.values())h.grow=1;for(const h of _)h.drawn=!0,h.mat.uniforms.uDraw.value=1;n.introDone=!0;return}n.deptIntroT=0;for(const h of B.values())h.grow=.02;a==="routes"?Rt():n.introDone=!0}}const wt=new IntersectionObserver(h=>{for(const z of h)n.visible=z.isIntersecting,n.visible?(n.ready&&!n._introStarted&&(n._introStarted=!0,Kn()),Qe()):xt()},{threshold:.12}),tn=()=>{n.tabVisible=!document.hidden,n.tabVisible?Qe():xt()};document.addEventListener("visibilitychange",tn);const nn=new ResizeObserver(()=>ot()),Ot=Promise.all([fetch(i.geoUrl).then(h=>{if(!h.ok)throw new Error("GeoJSON "+h.status);return h.json()}),fetch(i.routesUrl).then(h=>{if(!h.ok)throw new Error("rutas "+h.status);return h.json()})]).then(([h,z])=>{if(n.destroyed)return bt;if(jn(h,z),v&&i.intro!==!1){for(const I of B.values())I.grow=.02;oe.group&&oe.group.scale.setScalar(a==="routes"?.001:1)}else{n.introDone=!0;for(const I of _)I.drawn=!0,I.mat.uniforms.uDraw.value=1}return n.ready=!0,ot(),nn.observe(t),wt.observe(t),n.pending.splice(0).forEach(I=>I()),typeof i.onReady=="function"&&i.onReady(bt),bt}).catch(h=>{throw console.warn("[sv-map]",h),h});Ot.catch(()=>{});function Jn(){var h,z;if(!n.destroyed){n.destroyed=!0,xt(),wt.disconnect(),nn.disconnect(),document.removeEventListener("visibilitychange",tn),qe.removeEventListener("pointermove",gt),qe.removeEventListener("pointerleave",vn),qe.removeEventListener("pointerdown",Fe),qe.removeEventListener("pointerup",Zt);for(const x of Q)(h=x.dispose)==null||h.call(x);V&&V.dispose(),j&&j.dispose(),le&&le.dispose(),T.dispose(),E.dispose(),s.dispose(),(z=s.forceContextLoss)==null||z.call(s),f.remove()}}const bt={ready:Ot,destroy:Jn,resize:()=>ot(),focusZone:ut,playIntro:Rt,select:(h,z=!1)=>_t(h,z),get selected(){return n.selected},get mode(){return a},get state(){return{ready:n.ready,visible:n.visible,tabVisible:n.tabVisible,running:!!n.raf,introDone:n.introDone,focus:n.focus}}};return bt}const Je={zone:{A:"#4fc79a",B:"#5fb0e8",C:"#11679f",D:"#4a5058"},idle:"#c9ccd0",brand:"#2463d0",pulse:"#a9d4ff",ink:"#0b1118"},Qi=3.4,Yi=.06,sa=.05,la={A:0,B:1,C:2,D:3},Ki={chassis:"#3a4048",cab:"#ffffff",glass:"#9cc3e6",roof:"#f3f5f7",bedFloor:"#1b4aa0",bedSide:"#2463d0",bedBack:"#1d55bb",bedFront:"#2d6fe2",wheel:"#1a1d21",load:"#9ea3a8"},Ji=`
uniform float uTime; uniform float uDraw; uniform float uOpacity; uniform float uHl; uniform float uMotion; uniform float uLen; uniform float uPhase; uniform float uCasing;
uniform vec3 uCol; uniform vec3 uPulse;
varying float vT; varying float vSide; varying float vD;
void main(){
  if (vT > uDraw) discard;
  float s = abs(vSide);
  float aa = max(fwidth(vSide) * 1.5, 0.03);
  float head = uDraw < 0.999 ? smoothstep(0.0, 0.7, (uDraw - vT) * uLen) : 1.0;
  if (uCasing > 0.5) {
    float a = 1.0 - smoothstep(1.0 - aa, 1.0, s);
    gl_FragColor = vec4(1.0, 1.0, 1.0, a * uOpacity * head);
  } else {
    float cr = mix(0.5, 0.64, uHl);
    float a = 1.0 - smoothstep(cr - aa, cr, s);
    float p = fract(vD / 6.5 - uTime * 0.32 + uPhase);
    float pulse = smoothstep(0.45, 0.97, p) * (1.0 - smoothstep(0.97, 1.0, p)) * uMotion;
    vec3 col = mix(uCol, uPulse, pulse * 0.85);
    gl_FragColor = vec4(col, a * uOpacity * head);
  }
  #include <colorspace_fragment>
}`,er=`
uniform float uTime; uniform float uSpeed; uniform float uPhase; uniform vec3 uCol; uniform float uOpacity;
varying vec2 vUv;
void main(){
  float d = length(vUv - 0.5) * 2.0;
  float a = 0.0;
  for (int i = 0; i < 2; i++) {
    float r = fract(uTime * uSpeed + uPhase + float(i) * 0.5);
    a += (1.0 - smoothstep(0.0, 0.045, abs(d - r))) * pow(1.0 - r, 1.3) * 0.85;
    a += (1.0 - smoothstep(0.0, r, d)) * pow(1.0 - r, 2.0) * 0.12;
  }
  a *= 1.0 - smoothstep(0.94, 1.0, d);
  gl_FragColor = vec4(uCol, a * uOpacity);
  #include <colorspace_fragment>
}`,ca=`
uniform float uOpacity; uniform vec3 uCol; varying vec2 vUv;
void main(){ float d = length((vUv - 0.5) * 2.0); float a = 1.0 - smoothstep(0.1, 1.0, d); gl_FragColor = vec4(uCol, a * a * uOpacity);
  #include <colorspace_fragment>
}`,ua="svm-styles-light-v1";function tr(){if(document.getElementById(ua))return;const t=document.createElement("style");t.id=ua;const e=Je.zone;t.textContent=`
.svm-light{color:#0b1118}
.svm-light .svm-dept{font:700 9px/1 ${Se};letter-spacing:.16em;text-transform:uppercase;color:rgba(16,27,39,.58);text-shadow:0 1px 0 rgba(255,255,255,.45)}
.svm-light .svm-dept.svm-ondark{color:rgba(255,255,255,.82);text-shadow:0 1px 2px rgba(0,0,0,.25)}
.svm-light .svm-dept.svm-strong{color:#0b1118}
.svm-light .svm-dept.svm-ondark.svm-strong{color:#fff}
.svm-light .svm-ldest{font:600 11.5px/1 ${Se};color:#0b1118;background:rgba(255,255,255,.96);padding:5px 8px;border-radius:7px;box-shadow:0 6px 18px rgba(16,27,39,.16),0 1px 2px rgba(16,27,39,.08)}
.svm-light .svm-lq{display:flex;align-items:center;gap:9px;padding:7px 13px 7px 8px;border-radius:999px;background:#fff;box-shadow:0 12px 32px rgba(16,27,39,.18),0 1px 3px rgba(16,27,39,.1);font:500 12px/1 ${Se};color:rgba(16,27,39,.6)}
.svm-light .svm-lq b{font:700 13px/1 ${wo};color:#0b1118;letter-spacing:.005em}
.svm-light .svm-lq i{width:10px;height:10px;border-radius:50%;background:${Je.brand};box-shadow:0 0 0 3px rgba(36,99,208,.18);flex:none}
.svm-light .svm-lanchor{display:flex;align-items:center;gap:7px;padding:5px 9px 5px 5px;border-radius:8px;background:#fff;box-shadow:0 8px 22px rgba(16,27,39,.16),0 1px 2px rgba(16,27,39,.08);font:600 11.5px/1 ${Se};color:#0b1118}
.svm-light .svm-lanchor em{font-style:normal;font:700 8.5px/1 ${Se};letter-spacing:.14em;text-transform:uppercase;color:#fff;background:${Je.brand};padding:4px 6px;border-radius:5px}
.svm-lcard{min-width:236px;max-width:280px;padding:15px 16px 14px;border-radius:14px;background:#fff;color:#0b1118;border:1px solid rgba(16,27,39,.06);box-shadow:0 20px 48px rgba(16,27,39,.18),0 2px 6px rgba(16,27,39,.08)}
.svm-lcard .svm-k{color:rgba(16,27,39,.5);white-space:nowrap}
.svm-lcard .svm-row{flex-wrap:wrap;white-space:nowrap;row-gap:6px}
.svm-lcard .svm-t{color:#0b1118}
.svm-lcard .svm-sub{color:${Je.brand}}
.svm-lcard .svm-grid{border-top-color:rgba(16,27,39,.08)}
.svm-lcard .svm-grid span{color:rgba(16,27,39,.48)}
.svm-lcard .svm-grid b{color:#0b1118}
.svm-lcard .svm-grid b.svm-blue{color:${Je.brand}}
.svm-lcard .svm-row{color:rgba(16,27,39,.62)}
.svm-lcard .svm-mono{color:#0b1118}
.svm-lcard .svm-row .svm-blue{color:${Je.brand};font-family:${On};font-size:12px;font-weight:600}
.svm-lcard.svm-ltip{min-width:220px;max-width:300px;padding:11px 13px 11px}
.svm-lcard.svm-ltip .svm-t{font-size:15px;margin-top:6px}
.svm-lchip{display:inline-flex;align-items:center;white-space:nowrap;flex:none;font:700 9px/1 ${Se};letter-spacing:.12em;text-transform:uppercase;padding:4px 7px;border-radius:5px;color:#fff;background:${Je.brand}}
.svm-lchip.z-A{background:${e.A};color:#05301f}.svm-lchip.z-B{background:${e.B};color:#062a44}.svm-lchip.z-C{background:${e.C}}.svm-lchip.z-D{background:${e.D}}.svm-lchip.z-none{background:${Je.idle};color:#1b2a3a}
.svm-lpin{display:inline-flex;align-items:center;gap:6px;font:600 9.5px/1 ${Se};letter-spacing:.14em;text-transform:uppercase;color:${Je.brand}}
@media (max-width:640px){.svm-lcard{min-width:206px;padding:12px 13px}.svm-light .svm-lq{font-size:11px;padding:5px 10px 5px 7px;gap:7px}.svm-light .svm-lq b{font-size:11.5px}.svm-light .svm-lq span{display:none}.svm-light .svm-lanchor{font-size:10px;padding:4px 7px 4px 4px;gap:5px}.svm-light .svm-lanchor em{font-size:7.5px;padding:3px 4px}.svm-light .svm-dept{font-size:8px;letter-spacing:.12em}}
`,document.head.appendChild(t)}function co(t,{fill:e,dot:i,ring:a,logo:r}){const p=t.width,v=t.height,f=t.getContext("2d");f.clearRect(0,0,p,v);const w=p/2,g=p*.32,s=g+p*.12,d=v*.93,m=()=>{f.beginPath(),f.moveTo(w,d),f.bezierCurveTo(w-g*.3,d-(d-s)*.42,w-g,s+g*.62,w-g,s),f.arc(w,s,g,Math.PI,0),f.bezierCurveTo(w+g,s+g*.62,w+g*.3,d-(d-s)*.42,w,d),f.closePath()};if(f.save(),f.shadowColor="rgba(16,27,39,0.34)",f.shadowBlur=p*.09,f.shadowOffsetY=p*.035,m(),f.fillStyle=e,f.fill(),f.restore(),m(),f.lineWidth=Math.max(1.5,p*.014),f.strokeStyle="rgba(16,27,39,0.10)",f.stroke(),a&&(f.beginPath(),f.arc(w,s,g*.72,0,Math.PI*2),f.fillStyle=a,f.fill()),r){const E=g*1.02,T=r.naturalWidth/r.naturalHeight||1;f.drawImage(r,w-E*T/2,s-E/2,E*T,E)}else i&&(f.beginPath(),f.arc(w,s,g*(a?.5:.4),0,Math.PI*2),f.fillStyle=i,f.fill());return 1-d/v}function nr(t,e,i){const p=(e.maxX-e.minX)*1.28,v=(e.maxZ-e.minZ)*(1+.14*2)+8,f=Math.max(64,Math.round(512*v/p)),w=e.minX-(e.maxX-e.minX)*.14,g=e.minZ-(e.maxZ-e.minZ)*.14-4,s=document.createElement("canvas");s.width=512,s.height=f;const d=s.getContext("2d");d.fillStyle="#000";for(const L of t)d.beginPath(),L.forEach((P,A)=>{const n=(P[0]-w)/p*512,B=(P[1]-g)/v*f;A?d.lineTo(n,B):d.moveTo(n,B)}),d.closePath(),d.fill();const m=document.createElement("canvas");m.width=512,m.height=f;const E=m.getContext("2d"),T=i*512,U=[.25,.55,.85,1.15],O=14;E.globalAlpha=.07;for(const L of U)for(let P=0;P<O;P++){const A=P/O*Math.PI*2+L;E.drawImage(s,Math.cos(A)*T*L,Math.sin(A)*T*L)}const W=new po(m);return W.colorSpace=cn,{tex:W,cx:w+p/2,cz:g+v/2,w:p,h:v}}function or(t,e){var I,G;const i=((I=window.matchMedia)==null?void 0:I.call(window,"(prefers-reduced-motion: reduce)").matches)??!1,a=((G=window.matchMedia)==null?void 0:G.call(window,"(max-width: 760px), (pointer: coarse)").matches)??!1,r=!i,p=Je,v=Qi,f=Yi,w=v+f;if(Oa(),tr(),!Ha())return Na(t,e,"routes");getComputedStyle(t).position==="static"&&(t.style.position="relative");const g=document.createElement("div");g.className="svm-root svm-light svm-mode-routes";const s=document.createElement("div");s.className="svm-layer";const d=document.createElement("div");d.className="svm-pop",s.appendChild(d);const m=new ma({antialias:!0,alpha:!0,powerPreference:"high-performance"});m.setClearColor(16777215,0),m.outputColorSpace=cn,m.toneMapping=Ka;const E=1.5;m.setPixelRatio(Math.min(window.devicePixelRatio||1,E)),g.appendChild(m.domElement),g.appendChild(s),t.appendChild(g),m.domElement.setAttribute("role","img"),m.domElement.setAttribute("aria-label","Mapa 3D de El Salvador con las rutas de entrega desde las plantas de Grupo JOB");const T=new Eo,U=new ha(m),O=U.fromScene(new za,.04).texture;T.environment=O;const W=new va(22,1,1,3e3);T.add(new ga(16777215,14278373,.92));const L=new kn(16777215,1.14);L.position.set(-30,90,40),T.add(L);const P=new ht;T.add(P);const A={uTime:{value:0},uMotion:{value:r?1:0}},n={ready:!1,destroyed:!1,visible:!1,tabVisible:!document.hidden,raf:0,last:0,time:0,introDone:!1,introT:-1,deptIntroT:-1,introStarted:!1,focus:null,hoverDept:null,hoverRoute:null,pinned:null,featured:null,featIdx:-1,featT:0,selected:null,pointer:{x:0,y:0,nx:0,ny:0,inside:!1,dirty:!1,touch:!1},parallax:{x:0,y:0},size:{w:1,h:1},statsKey:"",statsT:0,pending:[],popKey:""},B=new Map,_=[],N=[],q=[],V=[],j={},le=[];let oe={},Q=null,C={},X=null,te=null,ce=null,J=null,Pe=null,me=[0,0];const ze=new wa,ie=new se,xe=new Mo,$e=new ba,st=new se,qn=new se(0,1,0),Dt=(o,l)=>{const c=Pe([o,l]);return[c[0]-me[0],c[1]-me[1]]},jn=a?4.4:2.7,At=a?7.6:5.4;function Vn(o){const l=new Ve({color:o,roughness:.42,metalness:0,envMapIntensity:.4}),c={value:0};return l.userData={uHl:c},l.onBeforeCompile=S=>{S.uniforms.uHl=c,S.fragmentShader=S.fragmentShader.replace("#include <common>",`#include <common>
uniform float uHl;`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
totalEmissiveRadiance += vec3(1.0) * uHl * 0.07;`)},l.customProgramCacheKey=()=>"svm-lcap",l}function mn(o){const l=new pe(o),c={};l.getHSL(c),l.setHSL(c.h,Math.min(1,c.s*1.05),c.l*.68);const S=new Wt({color:l});return S.onBeforeCompile=R=>{R.vertexShader=R.vertexShader.replace("#include <common>",`#include <common>
varying float vLy;`).replace("#include <project_vertex>",`#include <project_vertex>
vLy = position.y;`),R.fragmentShader=R.fragmentShader.replace("#include <common>",`#include <common>
varying float vLy;`).replace("#include <color_fragment>",`#include <color_fragment>
diffuseColor.rgb *= mix(0.74, 1.04, smoothstep(${(-f).toFixed(3)}, ${w.toFixed(3)}, vLy));`)},S.customProgramCacheKey=()=>"svm-lside",S}function Zn(o,l){var Z,K;const c=[];for(const H of o.features)for(const F of H.geometry.type==="Polygon"?[H.geometry.coordinates]:H.geometry.coordinates)c.push(...F[0]);Pe=Ao().fitWidth(Ra,{type:"MultiPoint",coordinates:c});let S=1e9,R=-1e9,y=1e9,u=-1e9;for(const H of c){const F=Pe(H);S=Math.min(S,F[0]),R=Math.max(R,F[0]),y=Math.min(y,F[1]),u=Math.max(u,F[1])}me=[(S+R)/2,(y+u)/2],J={minX:S-me[0],maxX:R-me[0],minZ:y-me[1],maxZ:u-me[1]};const k=(Z=l.plants)!=null&&Z.length?l.plants:[{id:"cantera",name:"Cantera JOB",sub:"Ciudad Arce",lon:l.origin.lon,lat:l.origin.lat}];oe=Object.fromEntries(k.map(H=>[H.id,H])),Q=l.coverage||null,C=l.soon||{};const D=Dt(k[0].lon,k[0].lat),b=new Map;for(const H of l.routes){const F=b.get(H.department);!F||la[H.zone]<la[F.zone]?b.set(H.department,{zone:H.zone,count:((F==null?void 0:F.count)||0)+1}):F.count++}b.has("la-libertad")?b.get("la-libertad").zone="A":b.set("la-libertad",{zone:"A",count:0});const M=[];for(const H of o.features){const F=H.properties.id,ee=H.properties.name||((K=Ie[F])==null?void 0:K.name)||F,Y=b.get(F)||null,ue=Q&&oe[Q[F]]||null,de=Q?(ue==null?void 0:ue.color)||p.idle:Y?p.zone[Y.zone]:p.idle,Ee=Vn(de),be=mn(de),_e=new Nn({color:16777215,linewidth:a?1:1.35,transparent:!0,opacity:.92,depthWrite:!1}),ke=new ht,ft=[];let Oe=0,dt=[0,0];for(const bn of H.geometry.type==="Polygon"?[H.geometry.coordinates]:H.geometry.coordinates){const Mt=Ia(bn[0].map(je=>Dt(je[0],je[1])));if(Mt.length<3)continue;M.push(Mt);const It=Math.abs(Lo(Mt)),mt=It<3,Et=Fn(Mt.map(je=>[je[0],-je[1]]),mt?sa*.4:sa),Be=new ya(Et.map(je=>new Ht(je[0],je[1]))),eo=new xa(Be,mt?{depth:v,bevelEnabled:!1,curveSegments:1}:{depth:v,bevelEnabled:!0,bevelThickness:f,bevelSize:f,bevelOffset:-f,bevelSegments:1,curveSegments:1});eo.rotateX(-Math.PI/2),V.push(eo);const to=new ae(eo,[Ee,be]);to.userData.id=F,ke.add(to),ft.push(to);const Po=mt?Et:Fn(Et,f),Ga=(mt?v:w)+.03,ko=[];for(const je of Po.concat([Po[0]]))ko.push(je[0],Ga,-je[1]);const no=new zo;no.setPositions(ko),V.push(no);const _o=new Ea(no,_e);_o.renderOrder=1,ke.add(_o),It>Oe&&(Oe=It,dt=Ua(Mt))}const pt={"la-libertad":[.6,3.2],"san-salvador":[.6,.6],"la-union":[-1.2,-.6],usulutan:[.5,-1.4],"la-paz":[.2,1.2],"santa-ana":[.6,-1.4],sonsonate:[-.6,.4]};pt[F]&&(dt[0]+=pt[F][0],dt[1]+=pt[F][1]),P.add(ke),V.push(Ee,be,_e);const St=Q?!!(ue!=null&&ue.dark):Y?Y.zone==="C"||Y.zone==="D":!1;B.set(F,{id:F,name:ee,group:ke,capMat:Ee,sideMat:be,edgeMat:_e,meshes:ft,lift:0,grow:1,labelPt:dt,served:Y,plant:ue,soon:oe[C[F]]||null}),e.labels!==!1&&!a&&Ge({kind:"dept",id:F,cls:"svm-dept"+(St?" svm-ondark":""),html:ee,pos:new se(dt[0],w+.1,dt[1]),prio:20})}[...B.values()].sort((H,F)=>Math.hypot(H.labelPt[0]-D[0],H.labelPt[1]-D[1])-Math.hypot(F.labelPt[0]-D[0],F.labelPt[1]-D[1])).forEach((H,F)=>{H.growDelay=F*.05});for(const[H,F,ee]of[[.03,.26,2.6],[.008,.42,.6]]){const Y=nr(M,J,H),ue=new Wt({map:Y.tex,color:"#1a2633",transparent:!0,opacity:F,depthWrite:!1}),de=new ae(new rt(Y.w,Y.h),ue);de.rotation.x=-Math.PI/2,de.position.set(Y.cx,-f-.03,Y.cz+ee),de.renderOrder=-2,P.add(de),V.push(de.geometry,ue,Y.tex)}k.forEach((H,F)=>Qn(H,F===0)),Me(l),r&&vt()}function Xn(o,l,c,S,R=0){const y=new ae(new rt(o,o),new He({vertexShader:Ft,fragmentShader:er,transparent:!0,depthWrite:!1,depthTest:!1,uniforms:{uTime:A.uTime,uSpeed:{value:S},uPhase:{value:R},uCol:{value:new pe(l)},uOpacity:{value:c}}}));return y.rotation.x=-Math.PI/2,V.push(y.geometry,y.material),y}const Lt=new rt(1,1);Lt.rotateX(-Math.PI/2),V.push(Lt);const Pt=new He({vertexShader:Ft,fragmentShader:ca,transparent:!0,depthWrite:!1,depthTest:!1,uniforms:{uOpacity:{value:.32},uCol:{value:new pe("#0e1a26")}}});V.push(Pt);function Qn(o,l){const c=Dt(o.lon,o.lat),S=l?p.brand:o.pin||p.brand,R=l?1:.86,y=new ht;y.position.set(c[0],w,c[1]);const u=r&&!o.soon,k=Xn((a?14:10)*R,S,u?.55:.3,u?.35:0,l?0:.37);k.position.y=.06,k.renderOrder=3,y.add(k);const D=new ai((a?1.6:1.05)*R,40);D.rotateX(-Math.PI/2);const b=new ae(D,new Wt({color:S,depthTest:!1,transparent:!0})),M=new ii((a?1.6:1.05)*R,(a?2.1:1.38)*R,40);M.rotateX(-Math.PI/2);const $=new ae(M,new Wt({color:16777215,depthTest:!1,transparent:!0}));b.position.y=$.position.y=.08,b.renderOrder=$.renderOrder=5,y.add($,b);const Z=document.createElement("canvas");Z.width=192,Z.height=240;const K=co(Z,{fill:S,ring:"#ffffff",dot:S}),H=new po(Z);H.colorSpace=cn,H.anisotropy=4;const F=new Ro({map:H,transparent:!0,depthWrite:!1}),ee=new Oo(F);ee.center.set(.5,K);const Y=new Ht(At*R*Z.width/Z.height,At*R);if(ee.scale.set(Y.x,Y.y,1),ee.position.y=.1,ee.renderOrder=9,y.add(ee),l){const de=new Image;de.onload=()=>{n.destroyed||(co(Z,{fill:S,ring:"#ffffff",logo:de}),H.needsUpdate=!0,n.ready&&wt(0))},de.src=new URL("assets/brand/logo-color-iso.png",document.baseURI).href}V.push(D,M,b.material,$.material,H,F),P.add(y),le.push(y),l&&Object.assign(j,{group:y,pin:ee,pinBase:Y,pos:c});const ue=l?"":` style="background:${S};box-shadow:0 0 0 3px ${S}2e"`;Ge({kind:"quarry",cls:"",html:`<div class="svm-lq"><i${ue}></i><b>${o.name}</b><span>· ${o.sub||""}</span></div>`,pos:new se(c[0],w+At*R*1.02,c[1]),prio:l?1e3:900,anchor:"top"})}function Me(o){const l=document.createElement("canvas");l.width=128,l.height=160;const c=co(l,{fill:"#ffffff",dot:p.brand}),S=new po(l);S.colorSpace=cn,S.anisotropy=4,V.push(S);const R=a?1.3:.76;[...o.routes].sort((u,k)=>u.km-k.km).forEach((u,k)=>{const D=u.coordinates.map(Oe=>Dt(Oe[0],Oe[1])),{geometry:b,cum:M,total:$}=$a(D,R),Z={uTime:A.uTime,uMotion:A.uMotion,uDraw:{value:r?0:1},uOpacity:{value:1},uHl:{value:0},uLen:{value:$},uPhase:{value:k*.173%1},uCol:{value:new pe(p.brand)},uPulse:{value:new pe(p.pulse)}},K=Oe=>new He({vertexShader:Wa,fragmentShader:Ji,transparent:!0,depthWrite:!1,depthTest:!1,side:fo,uniforms:{...Z,uCasing:{value:Oe}}}),H=new ae(b,K(1)),F=new ae(b,K(0));H.position.y=F.position.y=w+.05,H.renderOrder=3,F.renderOrder=4,P.add(H,F),V.push(b,H.material,F.material);const ee=D[D.length-1],Y=new ht;Y.position.set(ee[0],w,ee[1]);const ue=new Ro({map:S,transparent:!0,depthWrite:!1}),de=new Oo(ue);de.center.set(.5,c),de.renderOrder=9;const Ee=jn*(u.anchor?1.25:1),be=new Ht(Ee*l.width/l.height,Ee);de.scale.set(1e-4,1e-4,1),de.position.y=.06;const _e=new ae(Lt,Pt);_e.scale.set(be.x*.9,1,be.x*.5),_e.position.y=.07,_e.renderOrder=5,Y.add(_e,de),P.add(Y),V.push(ue),le.some(Oe=>Math.hypot(ee[0]-Oe.position.x,ee[1]-Oe.position.z)<(a?3.2:2.4))&&(Y.visible=!1);const ft={data:u,casing:H,core:F,U:Z,pts:D,cum:M,total:$,pg:Y,pin:de,pinMat:ue,blob:_e,pinBase:be,pinH:Ee,startAt:.75+k*.1,drawDur:.45+.85*Math.sqrt($/70),drawn:!r,popT:r?-1:-10,opacity:1,hl:0};_.push(ft),ft.label=Ge({kind:"dest",route:ft,cls:u.anchor?"":"svm-ldest",html:u.anchor?'<div class="svm-lanchor"><em>Cliente ancla</em>Condado Quetzal</div>':u.name,pos:new se(ee[0],w+Ee*.66,ee[1]),prio:u.anchor?500:10,anchor:"right"})})}function vt(){const o=e.trucks??(a?14:36),l=_.slice(),c=_.find(M=>M.data.anchor);c&&l.push(c,c);const S=[..._].sort((M,$)=>$.total-M.total).slice(0,10);let R=0;for(;l.length<o;)l.push(S[R++%S.length]);l.length=Math.min(l.length,o);const y=Ba(Ki);V.push(y.body,y.load);const u=new Ve({vertexColors:!0,roughness:.5,metalness:.05,envMapIntensity:.6}),k=new Ve({vertexColors:!0,roughness:.95,metalness:0}),D=l.length+1;X=new Nt(y.body,u,D),te=new Nt(y.load,k,D),ce=new Nt(Lt,new He({vertexShader:Fa,fragmentShader:ca,transparent:!0,depthWrite:!1,depthTest:!1,uniforms:{uOpacity:{value:.34},uCol:{value:new pe("#0e1a26")}}}),D);for(const M of[X,te,ce])M.frustumCulled=!1;ce.renderOrder=5,X.renderOrder=6,te.renderOrder=6,V.push(u,k,ce.material),P.add(ce,X,te);const b=new Map;l.forEach((M,$)=>{const Z=b.get(M)||0;b.set(M,Z+1);const K=Ae(M.total/4.4,3.4,16),H=1.2,F=2*K+2*H;q.push({r:M,oneWay:K,pause:H,period:F,offset:(Z*.41+$*.618%1)*F,vis:0,yaw:0})}),q.push({r:null,special:!0,t0:0,oneWay:1,pause:1.2,period:1,offset:0,vis:0,yaw:0})}function Ge(o){const l=document.createElement("div");l.className="svm-lbl "+(o.cls||""),l.innerHTML=o.html,s.insertBefore(l,d);const c={...o,el:l,w:0,h:0,x:-1e4,y:-1e4,on:!1};return N.push(c),c}const nt=()=>n.hoverRoute||n.pinned;function hn(){var y;const{w:o,h:l}=n.size,c=[],S=nt(),R=u=>u.prio+(u.route&&u.route===S?3e3:0)+(u.route&&u.route===n.featured?400:0)+(n.focus&&u.route&&u.route.data.zone===n.focus?100:0);for(const u of N.slice().sort((k,D)=>R(D)-R(k))){u.w||(u.w=u.el.offsetWidth,u.h=u.el.offsetHeight);let k=n.introDone||!r||u.kind!=="dest";if(u.kind==="dept"&&B.get(u.id).grow<.7&&(k=!1),u.kind==="quarry"&&j.group&&j.group.scale.x<.5&&(k=!1),u.kind==="dest"){const $=u.route;(!$.drawn||$.opacity<.5)&&(k=!1),$===S||$===n.featured||n.focus&&$.data.zone===n.focus||$.data.anchor||(k=!1)}if(ie.copy(u.pos),u.kind==="dept"){const $=B.get(u.id);ie.y=w*$.grow+$.lift+.1}u.kind==="dest"&&(B.get(u.route.data.department),ie.y=u.pos.y),ie.project(W);let D=(ie.x*.5+.5)*o,b=(-ie.y*.5+.5)*l;u.anchor==="left"?(D-=u.w+16,b-=u.h/2):u.anchor==="top"?(D-=u.w/2,b-=u.h+6):u.anchor==="right"&&(D+=12,b-=u.h/2),u.kind==="quarry"||(y=u.route)!=null&&y.data.anchor?(D=Ae(D,4,o-u.w-4),b=Ae(b,4,l-u.h-4)):(D-=u.w/2,b-=u.h/2);const M=[D-3,b-3,D+u.w+3,b+u.h+3];if(k&&ie.z<1){for(const $ of c)if(M[0]<$[2]&&M[2]>$[0]&&M[1]<$[3]&&M[3]>$[1]){k=!1;break}(M[0]<0||M[2]>o||M[1]<0||M[3]>l)&&(k=u.kind==="quarry")}else k=!1;k&&c.push(M),(Math.abs(D-u.x)>.25||Math.abs(b-u.y)>.25)&&(u.x=D,u.y=b,u.el.style.transform=`translate3d(${D.toFixed(1)}px,${b.toFixed(1)}px,0)`),k!==u.on&&(u.on=k,u.el.classList.toggle("svm-on",k))}}const ve={polar:0,az:0,margin:.02};let ot=160;const Ze=new se;function gt(o,l,c){W.position.set(Ze.x+c*Math.sin(o)*Math.sin(l),Ze.y+c*Math.cos(o),Ze.z+c*Math.sin(o)*Math.cos(l)),W.lookAt(Ze)}function vn(){if(!J)return;const o=W.aspect,l=et.degToRad;o>=1.6?(ve.polar=l(53),ve.az=l(-9)):o>=1.1?(ve.polar=l(47),ve.az=l(-13)):(ve.polar=l(42),ve.az=l(-20)),ve.margin=o>=1.6?.015:.025,Ze.set((J.minX+J.maxX)/2,0,(J.minZ+J.maxZ)/2);const c=[];for(const k of B.values())for(const D of k.meshes){const b=D.geometry.attributes.position.array;for(let M=0;M<b.length;M+=87)c.push(new se(b[M],b[M+1]>.5?w:-f,b[M+2]))}j.pos&&c.push(new se(j.pos[0],w+At,j.pos[1]));const S=1-ve.margin*2,R=new se,y=new se,u=()=>{let k=9,D=-9,b=9,M=-9;for(const $ of c)ie.copy($).project(W),k=Math.min(k,ie.x),D=Math.max(D,ie.x),b=Math.min(b,ie.y),M=Math.max(M,ie.y);return[k,D,b,M]};for(let k=0;k<3;k++){let D=10,b=2e3;for(let F=0;F<36;F++){const ee=(D+b)/2;gt(ve.polar,ve.az,ee),W.updateMatrixWorld();const Y=u();(Y[1]-Y[0])/2<=S&&(Y[3]-Y[2])/2<=S?b=ee:D=ee}ot=b,gt(ve.polar,ve.az,ot),W.updateMatrixWorld();const M=u(),$=(M[0]+M[1])/2,Z=(M[2]+M[3])/2,K=Math.tan(et.degToRad(W.fov/2))*ot,H=K*W.aspect;R.setFromMatrixColumn(W.matrixWorld,0),R.y=0,R.normalize(),y.set(-Math.sin(ve.az),0,-Math.cos(ve.az)),Ze.addScaledVector(R,$*H),Ze.addScaledVector(y,Z*K/Math.cos(ve.polar))}gt(ve.polar,ve.az,ot)}function Xe(){const o=Math.max(1,t.clientWidth),l=Math.max(1,t.clientHeight);n.size={w:o,h:l},m.setPixelRatio(Math.min(window.devicePixelRatio||1,E)),m.setSize(o,l,!1),W.aspect=o/l,W.updateProjectionMatrix();for(const c of B.values())c.edgeMat.resolution.set(o,l);vn();for(const c of N)c.w=0;n.ready&&wt(0)}const Fe=m.domElement;function Zt(o){const l=Fe.getBoundingClientRect();n.pointer.x=o.clientX-l.left,n.pointer.y=o.clientY-l.top,n.pointer.nx=n.pointer.x/l.width*2-1,n.pointer.ny=-(n.pointer.y/l.height)*2+1,n.pointer.inside=!0,n.pointer.dirty=!0}const qe=o=>{n.pointer.touch=o.pointerType==="touch",n.pointer.touch||Zt(o)},kt=()=>{n.pointer.inside=!1,n.pointer.dirty=!0};let lt=null;const Xt=o=>{lt={x:o.clientX,y:o.clientY,t:performance.now()}},Qt=o=>{if(!lt)return;const l=Math.hypot(o.clientX-lt.x,o.clientY-lt.y),c=performance.now()-lt.t;lt=null,!(l>10||c>600)&&(Zt(o),n.pointer.touch=o.pointerType==="touch",Rt(!0))};Fe.addEventListener("pointermove",qe),Fe.addEventListener("pointerleave",kt),Fe.addEventListener("pointerdown",Xt),Fe.addEventListener("pointerup",Qt);function ct(o,l,c){return ie.set(o,l,c).project(W),[(ie.x*.5+.5)*n.size.w,(-ie.y*.5+.5)*n.size.h]}function _t(o,l,c,S){const R=S[0]-c[0],y=S[1]-c[1],u=R*R+y*y||1,k=Ae(((o-c[0])*R+(l-c[1])*y)/u,0,1);return Math.hypot(o-c[0]-k*R,l-c[1]-k*y)}const ut=o=>!n.focus||o.data.zone===n.focus;function Rt(o=!1){n.pointer.dirty=!1;let l=null,c=null;if(n.pointer.inside){const{x:S,y:R}=n.pointer;let y=o?26:16;for(const u of _){if(!u.drawn||!ut(u))continue;const k=u.pts[u.pts.length-1];for(const D of[u.pinH*.62,.3]){const b=ct(k[0],w+D,k[1]),M=Math.hypot(b[0]-S,b[1]-R);M<y&&(y=M,l=u)}}if(!l){let u=o?14:7;for(const k of _){if(!k.drawn||!ut(k))continue;let D=null;for(const b of k.pts){const M=ct(b[0],w,b[1]);if(D){const $=_t(S,R,D,M);$<u&&(u=$,l=k)}D=M}}}if(!l){ze.setFromCamera({x:n.pointer.nx,y:n.pointer.ny},W);const u=[];for(const D of B.values())u.push(...D.meshes);const k=ze.intersectObjects(u,!1)[0];k&&(c=k.object.userData.id)}}if(l!==n.hoverRoute||c!==n.hoverDept){n.hoverRoute=l,n.hoverDept=c,g.classList.toggle("svm-hot",!!(l||c));for(const S of N)S.kind==="dept"&&S.el.classList.toggle("svm-strong",S.id===c);at()}}const yt=o=>`<span class="svm-lchip" style="background:${(o==null?void 0:o.pin)||p.brand}">${(o==null?void 0:o.name)||"Cantera JOB"}</span>`;function gn(o,l){var S;const c=oe[o.plant||o.zone]||oe.cantera;return`<div class="svm-lcard">
      <div class="svm-k">${yt(c)}${l?"Tu obra":"Ruta de despacho"}</div>
      <div class="svm-t">${o.anchor?"Condado Quetzal":o.name}</div>
      ${o.anchor?'<div class="svm-sub">Quezaltepeque · desarrollo propio del grupo</div>':`<div class="svm-sub" style="color:rgba(16,27,39,.5)">${((S=Ie[o.department])==null?void 0:S.name)||""}</div>`}
      <div class="svm-grid" style="grid-template-columns:repeat(2,auto)">
        <div><span>Distancia</span><b>${Math.round(o.km)} km</b></div>
        <div><span>Tiempo</span><b>${o.minutes} min</b></div>
      </div></div>`}function at(){const o=nt();let l="",c="";if(n.hoverRoute||n.pinned&&!n.hoverDept)l="r:"+o.data.id+(o===n.pinned&&!n.hoverRoute?":p":""),c=gn(o.data,o===n.pinned&&!n.hoverRoute);else if(n.hoverDept){const S=B.get(n.hoverDept),R=S==null?void 0:S.plant,y=_.filter(u=>u.data.department===n.hoverDept).length;l="d:"+n.hoverDept,c=`<div class="svm-lcard svm-ltip"><div class="svm-k">Departamento</div><div class="svm-t">${(S==null?void 0:S.name)||""}</div>
        <div class="svm-row">${R?`${yt(R)}<span>entrega con flete</span>`:S!=null&&S.soon?`<span class="svm-lchip z-none">Bloqueado por ahora</span><span>próximamente · ${S.soon.name}</span>`:'<span class="svm-lchip z-none">Sin flete por ahora</span><span>retiro en planta</span>'}</div>
        ${y?`<div class="svm-row">${y} ruta${y>1?"s":""} en el mapa</div>`:""}</div>`}l!==n.popKey&&(n.popKey=l,c&&(d.innerHTML=c)),d.classList.toggle("svm-on",!!c),c&&Yt()}function Yt(){const{w:o,h:l}=n.size,c=d.offsetWidth,S=d.offsetHeight;let R,y;const u=nt();if(u&&(n.hoverRoute||!n.hoverDept)){const k=u.pts[u.pts.length-1],D=ct(k[0],w+u.pinH*1.05,k[1]);R=D[0]+16,y=D[1]-S-6,R+c>o-8&&(R=D[0]-c-16),y<8&&(y=D[1]+u.pinH*6)}else R=n.pointer.x+16,y=n.pointer.y+18,R+c>o-8&&(R=n.pointer.x-c-16),y+S>l-8&&(y=n.pointer.y-S-14);R=Ae(R,6,Math.max(6,o-c-6)),y=Ae(y,6,Math.max(6,l-S-6)),d.style.transform=`translate3d(${R.toFixed(1)}px,${y.toFixed(1)}px,0)`}function yn(o){if(!n.ready){n.pending.push(()=>yn(o));return}n.focus=o&&_.some(l=>l.data.zone===o)?o:null,n.featured=null}function Kt(){if(!n.ready){n.pending.push(()=>Kt());return}if(r){n.introT=0,n.introDone=!1;for(const o of _)o.drawn=!1,o.U.uDraw.value=0,o.popT=-1}}function xn(o){if(!n.ready){n.pending.push(()=>xn(o));return}const l=o?_.find(c=>c.data.id===o):null;if(n.pinned=l||null,l){l.drawn||(l.drawn=!0,l.U.uDraw.value=1,l.popT=n.time),n.focus&&l.data.zone!==n.focus&&(n.focus=null);const c=q.find(S=>S.special);c&&(c.r=l,c.t0=n.time,c.oneWay=Ae(l.total/4.4,3.4,16),c.period=2*c.oneWay+2*c.pause,c.vis=0)}n.popKey="",at(),n.ready&&!n.raf&&wt(0)}function Yn(){return _.map(o=>({id:o.data.id,name:o.data.anchor?"Condado Quetzal (Quezaltepeque)":o.data.name,department:o.data.department,zone:o.data.zone,km:o.data.km,minutes:o.data.minutes,flete:Wn(o.data.zone),anchor:!!o.data.anchor})).sort((o,l)=>o.km-l.km)}function wn(o,l=!1){if(!n.ready){n.pending.push(()=>wn(o,l));return}if(n.selected=o&&B.has(o)?o:null,l&&n.selected&&typeof e.onSelect=="function"){const c=Ie[o];e.onSelect({id:o,name:B.get(o).name,km_from_quarry_approx:(c==null?void 0:c.km)??null,zone:(c==null?void 0:c.zone)??null,capital:(c==null?void 0:c.capital)??null,flete:Wn(c==null?void 0:c.zone)})}}function Jt(o,l,c){const S=l*o.total,R=o.cum;let y=0,u=R.length-1;for(;u-y>1;){const b=y+u>>1;R[b]<=S?y=b:u=b}const k=R[u]-R[y]||1,D=(S-R[y])/k;return c[0]=o.pts[y][0]+(o.pts[u][0]-o.pts[y][0])*D,c[1]=o.pts[y][1]+(o.pts[u][1]-o.pts[y][1])*D,c}const en=o=>{o=Ae(o,0,1);const l=1.9;return 1+(l+1)*Math.pow(o-1,3)+l*Math.pow(o-1,2)},Qe=[0,0],xt=[0,0];function Kn(o){n.time+=r?o:0,A.uTime.value=n.time;const l=n.time;if(n.deptIntroT>=0){n.deptIntroT+=o;for(const b of B.values())b.grow=.02+.98*bo((n.deptIntroT-b.growDelay)/.9);n.deptIntroT>2&&(n.deptIntroT=-1)}if(n.introT>=0){n.introT+=o;let b=!0;for(const M of _){const $=Gt((n.introT-M.startAt)/M.drawDur);M.U.uDraw.value=$,$>=1&&!M.drawn&&(M.drawn=!0,M.popT=l),$<1&&(b=!1)}{const M=Math.max(.001,en((n.introT-.35)/.55));for(const $ of le)$.scale.setScalar(M)}b&&(n.introT=-1,n.introDone=!0,n.featT=0)}if(r&&n.introDone&&!n.hoverRoute&&!n.pinned){if(n.featT-=o,n.featT<=0){const b=_.filter(ut);b.length&&(n.featIdx=(n.featIdx+1+Math.floor(b.length/3))%b.length,n.featured=b[n.featIdx]),n.featT=4.2}}else(n.hoverRoute||n.pinned)&&(n.featured=null);for(const b of B.values()){const M=b.id===n.hoverDept&&!n.hoverRoute,$=b.id===n.selected?.7:M?.55:0;b.lift=i?$:Le(b.lift,$,10,o),b.group.position.y=b.lift,b.group.scale.y=b.grow,b.capMat.userData.uHl.value=Le(b.capMat.userData.uHl.value,M?1:0,12,o)}const c=nt();let S=0,R=0;for(const b of _){const M=ut(b);M&&(S+=b.data.km,R++);const $=M?c&&b!==c?.35:1:.12;b.opacity=i?$:Le(b.opacity,$,8,o),b.hl=Le(b.hl,b===c?1:b===n.featured?.6:0,8,o),b.U.uOpacity.value=b.opacity,b.U.uHl.value=b.hl;const Z=b.popT<=-5?1:b.popT<0?0:en((l-b.popT)/.5),K=b===c||b===n.featured?1+.12*b.hl+(r?Math.sin(l*5)*.03*b.hl:0):1,H=Math.max(1e-4,Z*K*(.82+.18*b.opacity));b.pin.scale.set(b.pinBase.x*H,b.pinBase.y*H,1),b.pinMat.opacity=Ae(b.opacity*1.15,0,1),b.blob.visible=Z>.05}let y=0;if(X){const b=a?2.9:1.95;q.forEach((M,$)=>{const Z=M.r;let K,H;if(M.special?Z?(K=l-M.t0,H=K<M.period?1:0,H||(M.r=null)):(H=0,K=0):(H=Z.drawn&&ut(Z)?1:0,K=((l+M.offset)%M.period+M.period)%M.period),M.vis=Le(M.vis,H,6,o),!Z||M.vis<.01){xe.makeScale(0,0,0),X.setMatrixAt($,xe),te.setMatrixAt($,xe),ce.setMatrixAt($,xe);return}let F,ee=!0,Y=!0;K<M.oneWay?F=Gt(K/M.oneWay):K<M.oneWay+M.pause?(F=1,Y=!1):K<2*M.oneWay+M.pause?(F=1-Gt((K-M.oneWay-M.pause)/M.oneWay),ee=!1):(F=0,Y=!1),Jt(Z,F,Qe);const ue=.8/Z.total;Jt(Z,Ae(F+(ee?ue:-ue),0,1),xt);const de=xt[0]-Qe[0],Ee=xt[1]-Qe[1];if(Math.hypot(de,Ee)>1e-4){let ke=Math.atan2(-Ee,de)-M.yaw;ke=Math.atan2(Math.sin(ke),Math.cos(ke)),M.yaw+=ke*(1-Math.exp(-14*o))}H&&Y&&y++;const be=b*Math.max(1e-4,Math.min(1,M.vis*1.3));$e.setFromAxisAngle(qn,M.yaw),ie.set(Qe[0],w+.06,Qe[1]),st.setScalar(be),xe.compose(ie,$e,st),X.setMatrixAt($,xe);const _e=ee&&!(F>=1&&!Y);st.setScalar(_e?be:1e-4),xe.compose(ie,$e,st),te.setMatrixAt($,xe),st.set(be*1.45,1,be*.78),ie.set(Qe[0]+.12*be,w+.07,Qe[1]+.1*be),xe.compose(ie,$e,st),ce.setMatrixAt($,xe)}),X.instanceMatrix.needsUpdate=te.instanceMatrix.needsUpdate=ce.instanceMatrix.needsUpdate=!0}const u=n.pointer.inside&&!n.pointer.touch&&r?n.pointer.nx:0,k=n.pointer.inside&&!n.pointer.touch&&r?n.pointer.ny:0;n.parallax.x=Le(n.parallax.x,u,2,o),n.parallax.y=Le(n.parallax.y,k,2,o);const D=r?Math.sin(l*.1)*.018:0;if(gt(ve.polar-n.parallax.y*.035,ve.az+n.parallax.x*.06+D,ot),n.statsT+=o,e.onStats&&(n.statsT>.25||o===0)){n.statsT=0;const b={routes:R,km:Math.round(S),trucksActive:y},M=`${b.routes}|${b.km}|${b.trucksActive}`;if(M!==n.statsKey){n.statsKey=M;try{e.onStats(b)}catch($){console.warn($)}}}}function wt(o){Kn(o),W.updateMatrixWorld(),n.pointer.dirty&&Rt(),d.classList.contains("svm-on")&&at(),m.render(T,W),hn()}function tn(o){if(n.raf=0,n.destroyed||!n.visible||!n.tabVisible)return;const l=Math.min(.05,n.last?(o-n.last)/1e3:.016);n.last=o,wt(l),n.raf=requestAnimationFrame(tn)}function nn(){!n.raf&&n.ready&&n.visible&&n.tabVisible&&!n.destroyed&&(n.last=0,n.raf=requestAnimationFrame(tn))}function Ot(){n.raf&&cancelAnimationFrame(n.raf),n.raf=0}function Jn(){if(!n.introStarted&&(n.introStarted=!0,!(!r||e.intro===!1))){n.deptIntroT=0;for(const o of B.values())o.grow=.02;Kt()}}const bt=new IntersectionObserver(o=>{for(const l of o)n.visible=l.isIntersecting,n.visible?(n.ready&&Jn(),nn()):Ot()},{threshold:.12}),on=()=>{n.tabVisible=!document.hidden,n.tabVisible?nn():Ot()};document.addEventListener("visibilitychange",on);const an=new ResizeObserver(()=>Xe()),h=Promise.all([fetch(e.geoUrl).then(o=>{if(!o.ok)throw new Error("GeoJSON "+o.status);return o.json()}),fetch(e.routesUrl).then(o=>{if(!o.ok)throw new Error("rutas "+o.status);return o.json()})]).then(([o,l])=>{if(n.destroyed)return x;if(Zn(o,l),r&&e.intro!==!1){for(const c of B.values())c.grow=.02;for(const c of le)c.scale.setScalar(.001)}else{n.introDone=!0;for(const c of _)c.drawn=!0,c.U.uDraw.value=1,c.popT=-10}return n.ready=!0,Xe(),an.observe(t),bt.observe(t),n.pending.splice(0).forEach(c=>c()),typeof e.onReady=="function"&&e.onReady(x),x}).catch(o=>{throw console.warn("[sv-map]",o),o});h.catch(()=>{});function z(){var o,l;if(!n.destroyed){n.destroyed=!0,Ot(),bt.disconnect(),an.disconnect(),document.removeEventListener("visibilitychange",on),Fe.removeEventListener("pointermove",qe),Fe.removeEventListener("pointerleave",kt),Fe.removeEventListener("pointerdown",Xt),Fe.removeEventListener("pointerup",Qt);for(const c of V)(o=c.dispose)==null||o.call(c);for(const c of[X,te,ce])c==null||c.dispose();O.dispose(),U.dispose(),m.dispose(),(l=m.forceContextLoss)==null||l.call(m),g.remove()}}const x={ready:h,destroy:z,resize:()=>Xe(),focusZone:yn,playIntro:Kt,showDestination:xn,listDestinations:Yn,select:(o,l=!1)=>wn(o,l),get selected(){return n.selected},get mode(){return"routes"},get theme(){return"light"},get state(){var o;return{ready:n.ready,visible:n.visible,running:!!n.raf,introDone:n.introDone,focus:n.focus,pinned:((o=n.pinned)==null?void 0:o.data.id)??null}}};return x}function Ha(){try{const t=document.createElement("canvas");return!!(t.getContext("webgl2")||t.getContext("webgl"))}catch{return!1}}function Na(t,e,i){getComputedStyle(t).position==="static"&&(t.style.position="relative");const a=document.createElement("div");a.className="svm-root svm-fallback",t.appendChild(a);const r="http://www.w3.org/2000/svg",p=document.createElementNS(r,"svg");p.setAttribute("width","100%"),p.setAttribute("height","100%"),p.setAttribute("preserveAspectRatio","xMidYMid meet"),p.style.position="absolute",p.style.inset="0",a.appendChild(p);const v=["#2c6ce2","#22529f","#1d4177","#19335b","#162a45"],f=L=>{var P,A,n;return L==="la-libertad"?0:(((P=Ie[L])==null?void 0:P.km)??999)<50?1:(((A=Ie[L])==null?void 0:A.km)??999)<60?2:(((n=Ie[L])==null?void 0:n.km)??999)<110?3:4},w=new Map;let g=null,s=null,d=!1,m=null,E={};const T=[],U=()=>{for(const[L,P]of w){const A=L===g,n=m&&i!=="select"?m[L]?E[m[L]]||re.brand:"#c9ccd0":null;P.setAttribute("fill",A?re.brand:i==="select"?g?"#142233":"#1f3a5a":n||v[f(L)]),P.setAttribute("stroke",A?"#dff1ff":n?"#ffffff":"rgba(124,196,255,.45)")}for(const L of T)L.el.setAttribute("opacity",!s||L.zone===s?.95:.1)},O=Promise.all([fetch(e.geoUrl).then(L=>L.json()),fetch(e.routesUrl).then(L=>L.json())]).then(([L,P])=>{if(d)return W;P.coverage&&Array.isArray(P.plants)&&(m=P.coverage,E=Object.fromEntries(P.plants.map(_=>[_.id,_.color])));const A=[];for(const _ of L.features)for(const N of _.geometry.type==="Polygon"?[_.geometry.coordinates]:_.geometry.coordinates)A.push(...N[0]);const n=Ao().fitExtent([[8,8],[992,492]],{type:"MultiPoint",coordinates:A});p.setAttribute("viewBox","0 0 1000 500");const B=_=>"M"+_.map(N=>n(N).map(q=>q.toFixed(1)).join(",")).join("L")+"Z";for(const _ of L.features){const N=_.properties.id,q=document.createElementNS(r,"path");q.setAttribute("d",(_.geometry.type==="Polygon"?[_.geometry.coordinates]:_.geometry.coordinates).map(j=>B(j[0])).join("")),q.setAttribute("stroke-width","1"),i==="select"&&(q.style.cursor="pointer",q.addEventListener("click",()=>W.select(N,!0)));const V=document.createElementNS(r,"title");V.textContent=_.properties.name,q.appendChild(V),p.appendChild(q),w.set(N,q)}if(i==="routes")for(const _ of P.routes){const N=document.createElementNS(r,"polyline");N.setAttribute("points",_.coordinates.map(q=>n(q).map(V=>V.toFixed(1)).join(",")).join(" ")),N.setAttribute("fill","none"),N.setAttribute("stroke",_.anchor?re.amber:m?"#1d4fae":re.blueLight),N.setAttribute("stroke-width","2"),p.appendChild(N),T.push({el:N,zone:_.zone})}for(const _ of m?P.plants:[{...P.origin,pin:re.amber}]){const N=n([_.lon,_.lat]),q=document.createElementNS(r,"circle");q.setAttribute("cx",N[0]),q.setAttribute("cy",N[1]),q.setAttribute("r",6),q.setAttribute("fill",_.pin||re.amber),q.setAttribute("stroke","#ffffff"),q.setAttribute("stroke-width","2");const V=document.createElementNS(r,"title");V.textContent=_.soon?`${_.name} · Próximamente`:_.name,q.appendChild(V),p.appendChild(q)}return U(),i==="routes"&&e.onStats&&e.onStats({routes:P.routes.length,km:Math.round(P.routes.reduce((_,N)=>_+N.km,0)),trucksActive:0}),typeof e.onReady=="function"&&e.onReady(W),W});O.catch(L=>console.warn("[sv-map]",L));const W={ready:O,destroy(){d=!0,a.remove()},resize(){},playIntro(){},focusZone(L){s=L&&Vt[L]?L:null,U()},select(L,P=!1){if(!(L&&!Ie[L])&&(g=L||null,U(),P&&L&&typeof e.onSelect=="function")){const A=Ie[L];e.onSelect({id:L,name:A.name,km_from_quarry_approx:A.km,zone:A.zone,capital:A.capital,flete:Wn(A.zone)})}},get selected(){return g},get mode(){return i},get state(){return{ready:!0,fallback:!0}}};return e.selected&&W.select(e.selected),W}export{Ie as DEPARTMENTS,Je as LIGHT_PALETTE,Vt as ZONES,sr as default,Wn as fleteForZone,rr as kmForDepartment,sr as mountSVMap,ir as zoneForDepartment};
