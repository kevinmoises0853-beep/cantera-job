import{I as qi,F as ln,a as uo,b as Bt,W as ji,B as So,S as fi,V as re,c as He,d as Ln,U as di,e as Ht,f as Pn,M as ie,g as Hn,L as Vi,h as Mo,i as et,j as Eo,k as pi,l as Ve,m as Zi,P as Xi,n as Wt,o as mi,p as cn,A as Qi,q as Yi,r as hi,s as vi,H as gi,D as kn,G as ht,C as pe,N as Ki,t as rt,u as yi,E as xi,R as wi,v as Ji,O as oo,Z as ea,w as ta,x as na,y as un,z as fo,J as oa,K as Nt,Q as po,T as ia,X as aa,Y as Ro,_ as Oo,$ as bi,a0 as Si,a1 as Sn}from"./three-5qFCt21G.js";const Io=new So,Mn=new re;class Mi extends qi{constructor(){super(),this.isLineSegmentsGeometry=!0,this.type="LineSegmentsGeometry";const e=[-1,2,0,1,2,0,-1,1,0,1,1,0,-1,0,0,1,0,0,-1,-1,0,1,-1,0],a=[-1,2,1,2,-1,1,1,1,-1,-1,1,-1,-1,-2,1,-2],i=[0,2,1,2,3,1,2,4,3,4,5,3,4,6,5,6,7,5];this.setIndex(i),this.setAttribute("position",new ln(e,3)),this.setAttribute("uv",new ln(a,2))}applyMatrix4(e){const a=this.attributes.instanceStart,i=this.attributes.instanceEnd;return a!==void 0&&(a.applyMatrix4(e),i.applyMatrix4(e),a.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}setPositions(e){let a;e instanceof Float32Array?a=e:Array.isArray(e)&&(a=new Float32Array(e));const i=new uo(a,6,1);return this.setAttribute("instanceStart",new Bt(i,3,0)),this.setAttribute("instanceEnd",new Bt(i,3,3)),this.computeBoundingBox(),this.computeBoundingSphere(),this}setColors(e){let a;e instanceof Float32Array?a=e:Array.isArray(e)&&(a=new Float32Array(e));const i=new uo(a,6,1);return this.setAttribute("instanceColorStart",new Bt(i,3,0)),this.setAttribute("instanceColorEnd",new Bt(i,3,3)),this}fromWireframeGeometry(e){return this.setPositions(e.attributes.position.array),this}fromEdgesGeometry(e){return this.setPositions(e.attributes.position.array),this}fromMesh(e){return this.fromWireframeGeometry(new ji(e.geometry)),this}fromLineSegments(e){const a=e.geometry;return this.setPositions(a.attributes.position.array),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new So);const e=this.attributes.instanceStart,a=this.attributes.instanceEnd;e!==void 0&&a!==void 0&&(this.boundingBox.setFromBufferAttribute(e),Io.setFromBufferAttribute(a),this.boundingBox.union(Io))}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new fi),this.boundingBox===null&&this.computeBoundingBox();const e=this.attributes.instanceStart,a=this.attributes.instanceEnd;if(e!==void 0&&a!==void 0){const i=this.boundingSphere.center;this.boundingBox.getCenter(i);let r=0;for(let p=0,v=e.count;p<v;p++)Mn.fromBufferAttribute(e,p),r=Math.max(r,i.distanceToSquared(Mn)),Mn.fromBufferAttribute(a,p),r=Math.max(r,i.distanceToSquared(Mn));this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error("THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.",this)}}toJSON(){}applyMatrix(e){return console.warn("THREE.LineSegmentsGeometry: applyMatrix() has been renamed to applyMatrix4()."),this.applyMatrix4(e)}}Pn.line={worldUnits:{value:1},linewidth:{value:1},resolution:{value:new Ht(1,1)},dashOffset:{value:0},dashScale:{value:1},dashSize:{value:1},gapSize:{value:1}};Ln.line={uniforms:di.merge([Pn.common,Pn.fog,Pn.line]),vertexShader:`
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
		`};class Nn extends He{constructor(e){super({type:"LineMaterial",uniforms:di.clone(Ln.line.uniforms),vertexShader:Ln.line.vertexShader,fragmentShader:Ln.line.fragmentShader,clipping:!0}),this.isLineMaterial=!0,this.setValues(e)}get color(){return this.uniforms.diffuse.value}set color(e){this.uniforms.diffuse.value=e}get worldUnits(){return"WORLD_UNITS"in this.defines}set worldUnits(e){e===!0?this.defines.WORLD_UNITS="":delete this.defines.WORLD_UNITS}get linewidth(){return this.uniforms.linewidth.value}set linewidth(e){this.uniforms.linewidth&&(this.uniforms.linewidth.value=e)}get dashed(){return"USE_DASH"in this.defines}set dashed(e){e===!0!==this.dashed&&(this.needsUpdate=!0),e===!0?this.defines.USE_DASH="":delete this.defines.USE_DASH}get dashScale(){return this.uniforms.dashScale.value}set dashScale(e){this.uniforms.dashScale.value=e}get dashSize(){return this.uniforms.dashSize.value}set dashSize(e){this.uniforms.dashSize.value=e}get dashOffset(){return this.uniforms.dashOffset.value}set dashOffset(e){this.uniforms.dashOffset.value=e}get gapSize(){return this.uniforms.gapSize.value}set gapSize(e){this.uniforms.gapSize.value=e}get opacity(){return this.uniforms.opacity.value}set opacity(e){this.uniforms&&(this.uniforms.opacity.value=e)}get resolution(){return this.uniforms.resolution.value}set resolution(e){this.uniforms.resolution.value.copy(e)}get alphaToCoverage(){return"USE_ALPHA_TO_COVERAGE"in this.defines}set alphaToCoverage(e){this.defines&&(e===!0!==this.alphaToCoverage&&(this.needsUpdate=!0),e===!0?(this.defines.USE_ALPHA_TO_COVERAGE="",this.extensions.derivatives=!0):(delete this.defines.USE_ALPHA_TO_COVERAGE,this.extensions.derivatives=!1))}}const Uo=new re,$o=new re,Te=new Hn,Ce=new Hn,Ye=new Hn,io=new re,ao=new Mo,De=new Vi,Bo=new re,En=new So,zn=new fi,Ke=new Hn;let tt,Ct;function Wo(t,e,a){return Ke.set(0,0,-e,1).applyMatrix4(t.projectionMatrix),Ke.multiplyScalar(1/Ke.w),Ke.x=Ct/a.width,Ke.y=Ct/a.height,Ke.applyMatrix4(t.projectionMatrixInverse),Ke.multiplyScalar(1/Ke.w),Math.abs(Math.max(Ke.x,Ke.y))}function ra(t,e){const a=t.matrixWorld,i=t.geometry,r=i.attributes.instanceStart,p=i.attributes.instanceEnd,v=Math.min(i.instanceCount,r.count);for(let f=0,w=v;f<w;f++){De.start.fromBufferAttribute(r,f),De.end.fromBufferAttribute(p,f),De.applyMatrix4(a);const g=new re,s=new re;tt.distanceSqToSegment(De.start,De.end,s,g),s.distanceTo(g)<Ct*.5&&e.push({point:s,pointOnLine:g,distance:tt.origin.distanceTo(s),object:t,face:null,faceIndex:f,uv:null,uv1:null})}}function sa(t,e,a){const i=e.projectionMatrix,p=t.material.resolution,v=t.matrixWorld,f=t.geometry,w=f.attributes.instanceStart,g=f.attributes.instanceEnd,s=Math.min(f.instanceCount,w.count),d=-e.near;tt.at(1,Ye),Ye.w=1,Ye.applyMatrix4(e.matrixWorldInverse),Ye.applyMatrix4(i),Ye.multiplyScalar(1/Ye.w),Ye.x*=p.x/2,Ye.y*=p.y/2,Ye.z=0,io.copy(Ye),ao.multiplyMatrices(e.matrixWorldInverse,v);for(let m=0,M=s;m<M;m++){if(Te.fromBufferAttribute(w,m),Ce.fromBufferAttribute(g,m),Te.w=1,Ce.w=1,Te.applyMatrix4(ao),Ce.applyMatrix4(ao),Te.z>d&&Ce.z>d)continue;if(Te.z>d){const k=Te.z-Ce.z,R=(Te.z-d)/k;Te.lerp(Ce,R)}else if(Ce.z>d){const k=Ce.z-Te.z,R=(Ce.z-d)/k;Ce.lerp(Te,R)}Te.applyMatrix4(i),Ce.applyMatrix4(i),Te.multiplyScalar(1/Te.w),Ce.multiplyScalar(1/Ce.w),Te.x*=p.x/2,Te.y*=p.y/2,Ce.x*=p.x/2,Ce.y*=p.y/2,De.start.copy(Te),De.start.z=0,De.end.copy(Ce),De.end.z=0;const O=De.closestPointToPointParameter(io,!0);De.at(O,Bo);const S=et.lerp(Te.z,Ce.z,O),I=S>=-1&&S<=1,B=io.distanceTo(Bo)<Ct*.5;if(I&&B){De.start.fromBufferAttribute(w,m),De.end.fromBufferAttribute(g,m),De.start.applyMatrix4(v),De.end.applyMatrix4(v);const k=new re,R=new re;tt.distanceSqToSegment(De.start,De.end,R,k),a.push({point:R,pointOnLine:k,distance:tt.origin.distanceTo(R),object:t,face:null,faceIndex:m,uv:null,uv1:null})}}}class la extends ie{constructor(e=new Mi,a=new Nn({color:Math.random()*16777215})){super(e,a),this.isLineSegments2=!0,this.type="LineSegments2"}computeLineDistances(){const e=this.geometry,a=e.attributes.instanceStart,i=e.attributes.instanceEnd,r=new Float32Array(2*a.count);for(let v=0,f=0,w=a.count;v<w;v++,f+=2)Uo.fromBufferAttribute(a,v),$o.fromBufferAttribute(i,v),r[f]=f===0?0:r[f-1],r[f+1]=r[f]+Uo.distanceTo($o);const p=new uo(r,2,1);return e.setAttribute("instanceDistanceStart",new Bt(p,1,0)),e.setAttribute("instanceDistanceEnd",new Bt(p,1,1)),this}raycast(e,a){const i=this.material.worldUnits,r=e.camera;r===null&&!i&&console.error('LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.');const p=e.params.Line2!==void 0&&e.params.Line2.threshold||0;tt=e.ray;const v=this.matrixWorld,f=this.geometry,w=this.material;Ct=w.linewidth+p,f.boundingSphere===null&&f.computeBoundingSphere(),zn.copy(f.boundingSphere).applyMatrix4(v);let g;if(i)g=Ct*.5;else{const d=Math.max(r.near,zn.distanceToPoint(tt.origin));g=Wo(r,d,w.resolution)}if(zn.radius+=g,tt.intersectsSphere(zn)===!1)return;f.boundingBox===null&&f.computeBoundingBox(),En.copy(f.boundingBox).applyMatrix4(v);let s;if(i)s=Ct*.5;else{const d=Math.max(r.near,En.distanceToPoint(tt.origin));s=Wo(r,d,w.resolution)}En.expandByScalar(s),tt.intersectsBox(En)!==!1&&(i?ra(this,a):sa(this,r,a))}}class zo extends Mi{constructor(){super(),this.isLineGeometry=!0,this.type="LineGeometry"}setPositions(e){const a=e.length-3,i=new Float32Array(2*a);for(let r=0;r<a;r+=3)i[2*r]=e[r],i[2*r+1]=e[r+1],i[2*r+2]=e[r+2],i[2*r+3]=e[r+3],i[2*r+4]=e[r+4],i[2*r+5]=e[r+5];return super.setPositions(i),this}setColors(e){const a=e.length-3,i=new Float32Array(2*a);for(let r=0;r<a;r+=3)i[2*r]=e[r],i[2*r+1]=e[r+1],i[2*r+2]=e[r+2],i[2*r+3]=e[r+3],i[2*r+4]=e[r+4],i[2*r+5]=e[r+5];return super.setColors(i),this}fromLine(e){const a=e.geometry;return this.setPositions(a.attributes.position.array),this}}class Ei extends la{constructor(e=new zo,a=new Nn({color:Math.random()*16777215})){super(e,a),this.isLine2=!0,this.type="Line2"}}class zi extends Eo{constructor(e=null){super();const a=new pi;a.deleteAttribute("uv");const i=new Ve({side:Zi}),r=new Ve;let p=5;e!==null&&e._useLegacyLights===!1&&(p=900);const v=new Xi(16777215,p,28,2);v.position.set(.418,16.199,.3),this.add(v);const f=new ie(a,i);f.position.set(-.757,13.219,.717),f.scale.set(31.713,28.305,28.591),this.add(f);const w=new ie(a,r);w.position.set(-10.906,2.009,1.846),w.rotation.set(0,-.195,0),w.scale.set(2.328,7.905,4.651),this.add(w);const g=new ie(a,r);g.position.set(-5.607,-.754,-.758),g.rotation.set(0,.994,0),g.scale.set(1.97,1.534,3.955),this.add(g);const s=new ie(a,r);s.position.set(6.167,.857,7.803),s.rotation.set(0,.561,0),s.scale.set(3.927,6.285,3.687),this.add(s);const d=new ie(a,r);d.position.set(-2.017,.018,6.124),d.rotation.set(0,.333,0),d.scale.set(2.002,4.566,2.064),this.add(d);const m=new ie(a,r);m.position.set(2.291,-.756,-2.621),m.rotation.set(0,-.286,0),m.scale.set(1.546,1.552,1.496),this.add(m);const M=new ie(a,r);M.position.set(-2.193,-.369,-5.547),M.rotation.set(0,.516,0),M.scale.set(3.875,3.487,2.986),this.add(M);const C=new ie(a,Ut(50));C.position.set(-16.116,14.37,8.208),C.scale.set(.1,2.428,2.739),this.add(C);const O=new ie(a,Ut(50));O.position.set(-16.109,18.021,-8.207),O.scale.set(.1,2.425,2.751),this.add(O);const S=new ie(a,Ut(17));S.position.set(14.904,12.198,-1.832),S.scale.set(.15,4.265,6.331),this.add(S);const I=new ie(a,Ut(43));I.position.set(-.462,8.89,14.52),I.scale.set(4.38,5.441,.088),this.add(I);const B=new ie(a,Ut(20));B.position.set(3.235,11.486,-12.541),B.scale.set(2.5,2,.1),this.add(B);const k=new ie(a,Ut(100));k.position.set(0,20,0),k.scale.set(1,.1,1),this.add(k)}dispose(){const e=new Set;this.traverse(a=>{a.isMesh&&(e.add(a.geometry),e.add(a.material))});for(const a of e)a.dispose()}}function Ut(t){const e=new Wt;return e.color.setScalar(t),e}function _n(t,e){return t==null||e==null?NaN:t<e?-1:t>e?1:t>=e?0:NaN}function ca(t,e){return t==null||e==null?NaN:e<t?-1:e>t?1:e>=t?0:NaN}function Ti(t){let e,a,i;t.length!==2?(e=_n,a=(f,w)=>_n(t(f),w),i=(f,w)=>t(f)-w):(e=t===_n||t===ca?t:ua,a=t,i=t);function r(f,w,g=0,s=f.length){if(g<s){if(e(w,w)!==0)return s;do{const d=g+s>>>1;a(f[d],w)<0?g=d+1:s=d}while(g<s)}return g}function p(f,w,g=0,s=f.length){if(g<s){if(e(w,w)!==0)return s;do{const d=g+s>>>1;a(f[d],w)<=0?g=d+1:s=d}while(g<s)}return g}function v(f,w,g=0,s=f.length){const d=r(f,w,g,s-1);return d>g&&i(f[d-1],w)>-i(f[d],w)?d-1:d}return{left:r,center:v,right:p}}function ua(){return 0}function fa(t){return t===null?NaN:+t}Ti(_n);Ti(fa).center;class da{constructor(){this._partials=new Float64Array(32),this._n=0}add(e){const a=this._partials;let i=0;for(let r=0;r<this._n&&r<32;r++){const p=a[r],v=e+p,f=Math.abs(e)<Math.abs(p)?e-(v-p):p-(v-e);f&&(a[i++]=f),e=v}return a[i]=e,this._n=i+1,this}valueOf(){const e=this._partials;let a=this._n,i,r,p,v=0;if(a>0){for(v=e[--a];a>0&&(i=v,r=e[--a],v=i+r,p=r-(v-i),!p););a>0&&(p<0&&e[a-1]<0||p>0&&e[a-1]>0)&&(r=p*2,i=v+r,r==i-v&&(v=i))}return v}}function*pa(t){for(const e of t)yield*e}function Ci(t){return Array.from(pa(t))}var fe=1e-6,ne=Math.PI,Ue=ne/2,Fo=ne/4,Ne=ne*2,We=180/ne,we=ne/180,he=Math.abs,Di=Math.atan,fn=Math.atan2,ge=Math.cos,ma=Math.exp,ha=Math.log,ye=Math.sin,va=Math.sign||function(t){return t>0?1:t<0?-1:0},Gn=Math.sqrt,ga=Math.tan;function ya(t){return t>1?0:t<-1?ne:Math.acos(t)}function dn(t){return t>1?Ue:t<-1?-Ue:Math.asin(t)}function rn(){}function In(t,e){t&&No.hasOwnProperty(t.type)&&No[t.type](t,e)}var Ho={Feature:function(t,e){In(t.geometry,e)},FeatureCollection:function(t,e){for(var a=t.features,i=-1,r=a.length;++i<r;)In(a[i].geometry,e)}},No={Sphere:function(t,e){e.sphere()},Point:function(t,e){t=t.coordinates,e.point(t[0],t[1],t[2])},MultiPoint:function(t,e){for(var a=t.coordinates,i=-1,r=a.length;++i<r;)t=a[i],e.point(t[0],t[1],t[2])},LineString:function(t,e){mo(t.coordinates,e,0)},MultiLineString:function(t,e){for(var a=t.coordinates,i=-1,r=a.length;++i<r;)mo(a[i],e,0)},Polygon:function(t,e){Go(t.coordinates,e)},MultiPolygon:function(t,e){for(var a=t.coordinates,i=-1,r=a.length;++i<r;)Go(a[i],e)},GeometryCollection:function(t,e){for(var a=t.geometries,i=-1,r=a.length;++i<r;)In(a[i],e)}};function mo(t,e,a){var i=-1,r=t.length-a,p;for(e.lineStart();++i<r;)p=t[i],e.point(p[0],p[1],p[2]);e.lineEnd()}function Go(t,e){var a=-1,i=t.length;for(e.polygonStart();++a<i;)mo(t[a],e,1);e.polygonEnd()}function xa(t,e){t&&Ho.hasOwnProperty(t.type)?Ho[t.type](t,e):In(t,e)}function ho(t){return[fn(t[1],t[0]),dn(t[2])]}function qt(t){var e=t[0],a=t[1],i=ge(a);return[i*ge(e),i*ye(e),ye(a)]}function Tn(t,e){return t[0]*e[0]+t[1]*e[1]+t[2]*e[2]}function Un(t,e){return[t[1]*e[2]-t[2]*e[1],t[2]*e[0]-t[0]*e[2],t[0]*e[1]-t[1]*e[0]]}function ro(t,e){t[0]+=e[0],t[1]+=e[1],t[2]+=e[2]}function Cn(t,e){return[t[0]*e,t[1]*e,t[2]*e]}function vo(t){var e=Gn(t[0]*t[0]+t[1]*t[1]+t[2]*t[2]);t[0]/=e,t[1]/=e,t[2]/=e}function go(t,e){function a(i,r){return i=t(i,r),e(i[0],i[1])}return t.invert&&e.invert&&(a.invert=function(i,r){return i=e.invert(i,r),i&&t.invert(i[0],i[1])}),a}function yo(t,e){return he(t)>ne&&(t-=Math.round(t/Ne)*Ne),[t,e]}yo.invert=yo;function Ai(t,e,a){return(t%=Ne)?e||a?go(jo(t),Vo(e,a)):jo(t):e||a?Vo(e,a):yo}function qo(t){return function(e,a){return e+=t,he(e)>ne&&(e-=Math.round(e/Ne)*Ne),[e,a]}}function jo(t){var e=qo(t);return e.invert=qo(-t),e}function Vo(t,e){var a=ge(t),i=ye(t),r=ge(e),p=ye(e);function v(f,w){var g=ge(w),s=ge(f)*g,d=ye(f)*g,m=ye(w),M=m*a+s*i;return[fn(d*r-M*p,s*a-m*i),dn(M*r+d*p)]}return v.invert=function(f,w){var g=ge(w),s=ge(f)*g,d=ye(f)*g,m=ye(w),M=m*r-d*p;return[fn(d*r+m*p,s*a+M*i),dn(M*a-s*i)]},v}function wa(t){t=Ai(t[0]*we,t[1]*we,t.length>2?t[2]*we:0);function e(a){return a=t(a[0]*we,a[1]*we),a[0]*=We,a[1]*=We,a}return e.invert=function(a){return a=t.invert(a[0]*we,a[1]*we),a[0]*=We,a[1]*=We,a},e}function ba(t,e,a,i,r,p){if(a){var v=ge(e),f=ye(e),w=i*a;r==null?(r=e+i*Ne,p=e-w/2):(r=Zo(v,r),p=Zo(v,p),(i>0?r<p:r>p)&&(r+=i*Ne));for(var g,s=r;i>0?s>p:s<p;s-=w)g=ho([v,-f*ge(s),-f*ye(s)]),t.point(g[0],g[1])}}function Zo(t,e){e=qt(e),e[0]-=t,vo(e);var a=ya(-e[1]);return((-e[2]<0?-a:a)+Ne-fe)%Ne}function Li(){var t=[],e;return{point:function(a,i,r){e.push([a,i,r])},lineStart:function(){t.push(e=[])},lineEnd:rn,rejoin:function(){t.length>1&&t.push(t.pop().concat(t.shift()))},result:function(){var a=t;return t=[],e=null,a}}}function Rn(t,e){return he(t[0]-e[0])<fe&&he(t[1]-e[1])<fe}function Dn(t,e,a,i){this.x=t,this.z=e,this.o=a,this.e=i,this.v=!1,this.n=this.p=null}function Pi(t,e,a,i,r){var p=[],v=[],f,w;if(t.forEach(function(C){if(!((O=C.length-1)<=0)){var O,S=C[0],I=C[O],B;if(Rn(S,I)){if(!S[2]&&!I[2]){for(r.lineStart(),f=0;f<O;++f)r.point((S=C[f])[0],S[1]);r.lineEnd();return}I[0]+=2*fe}p.push(B=new Dn(S,C,null,!0)),v.push(B.o=new Dn(S,null,B,!1)),p.push(B=new Dn(I,C,null,!1)),v.push(B.o=new Dn(I,null,B,!0))}}),!!p.length){for(v.sort(e),Xo(p),Xo(v),f=0,w=v.length;f<w;++f)v[f].e=a=!a;for(var g=p[0],s,d;;){for(var m=g,M=!0;m.v;)if((m=m.n)===g)return;s=m.z,r.lineStart();do{if(m.v=m.o.v=!0,m.e){if(M)for(f=0,w=s.length;f<w;++f)r.point((d=s[f])[0],d[1]);else i(m.x,m.n.x,1,r);m=m.n}else{if(M)for(s=m.p.z,f=s.length-1;f>=0;--f)r.point((d=s[f])[0],d[1]);else i(m.x,m.p.x,-1,r);m=m.p}m=m.o,s=m.z,M=!M}while(!m.v);r.lineEnd()}}}function Xo(t){if(e=t.length){for(var e,a=0,i=t[0],r;++a<e;)i.n=r=t[a],r.p=i,i=r;i.n=r=t[0],r.p=i}}function so(t){return he(t[0])<=ne?t[0]:va(t[0])*((he(t[0])+ne)%Ne-ne)}function Sa(t,e){var a=so(e),i=e[1],r=ye(i),p=[ye(a),-ge(a),0],v=0,f=0,w=new da;r===1?i=Ue+fe:r===-1&&(i=-Ue-fe);for(var g=0,s=t.length;g<s;++g)if(m=(d=t[g]).length)for(var d,m,M=d[m-1],C=so(M),O=M[1]/2+Fo,S=ye(O),I=ge(O),B=0;B<m;++B,C=R,S=U,I=$,M=k){var k=d[B],R=so(k),n=k[1]/2+Fo,U=ye(n),$=ge(n),G=R-C,V=G>=0?1:-1,j=V*G,q=j>ne,le=S*U;if(w.add(fn(le*V*ye(j),I*$+le*ge(j))),v+=q?G+V*Ne:G,q^C>=a^R>=a){var oe=Un(qt(M),qt(k));vo(oe);var Q=Un(p,oe);vo(Q);var D=(q^G>=0?-1:1)*dn(Q[2]);(i>D||i===D&&(oe[0]||oe[1]))&&(f+=q^G>=0?1:-1)}}return(v<-fe||v<fe&&w<-1e-12)^f&1}function ki(t,e,a,i){return function(r){var p=e(r),v=Li(),f=e(v),w=!1,g,s,d,m={point:M,lineStart:O,lineEnd:S,polygonStart:function(){m.point=I,m.lineStart=B,m.lineEnd=k,s=[],g=[]},polygonEnd:function(){m.point=M,m.lineStart=O,m.lineEnd=S,s=Ci(s);var R=Sa(g,i);s.length?(w||(r.polygonStart(),w=!0),Pi(s,Ea,R,a,r)):R&&(w||(r.polygonStart(),w=!0),r.lineStart(),a(null,null,1,r),r.lineEnd()),w&&(r.polygonEnd(),w=!1),s=g=null},sphere:function(){r.polygonStart(),r.lineStart(),a(null,null,1,r),r.lineEnd(),r.polygonEnd()}};function M(R,n){t(R,n)&&r.point(R,n)}function C(R,n){p.point(R,n)}function O(){m.point=C,p.lineStart()}function S(){m.point=M,p.lineEnd()}function I(R,n){d.push([R,n]),f.point(R,n)}function B(){f.lineStart(),d=[]}function k(){I(d[0][0],d[0][1]),f.lineEnd();var R=f.clean(),n=v.result(),U,$=n.length,G,V,j;if(d.pop(),g.push(d),d=null,!!$){if(R&1){if(V=n[0],(G=V.length-1)>0){for(w||(r.polygonStart(),w=!0),r.lineStart(),U=0;U<G;++U)r.point((j=V[U])[0],j[1]);r.lineEnd()}return}$>1&&R&2&&n.push(n.pop().concat(n.shift())),s.push(n.filter(Ma))}}return m}}function Ma(t){return t.length>1}function Ea(t,e){return((t=t.x)[0]<0?t[1]-Ue-fe:Ue-t[1])-((e=e.x)[0]<0?e[1]-Ue-fe:Ue-e[1])}var Qo=ki(function(){return!0},za,Ca,[-ne,-Ue]);function za(t){var e=NaN,a=NaN,i=NaN,r;return{lineStart:function(){t.lineStart(),r=1},point:function(p,v){var f=p>0?ne:-ne,w=he(p-e);he(w-ne)<fe?(t.point(e,a=(a+v)/2>0?Ue:-Ue),t.point(i,a),t.lineEnd(),t.lineStart(),t.point(f,a),t.point(p,a),r=0):i!==f&&w>=ne&&(he(e-i)<fe&&(e-=i*fe),he(p-f)<fe&&(p-=f*fe),a=Ta(e,a,p,v),t.point(i,a),t.lineEnd(),t.lineStart(),t.point(f,a),r=0),t.point(e=p,a=v),i=f},lineEnd:function(){t.lineEnd(),e=a=NaN},clean:function(){return 2-r}}}function Ta(t,e,a,i){var r,p,v=ye(t-a);return he(v)>fe?Di((ye(e)*(p=ge(i))*ye(a)-ye(i)*(r=ge(e))*ye(t))/(r*p*v)):(e+i)/2}function Ca(t,e,a,i){var r;if(t==null)r=a*Ue,i.point(-ne,r),i.point(0,r),i.point(ne,r),i.point(ne,0),i.point(ne,-r),i.point(0,-r),i.point(-ne,-r),i.point(-ne,0),i.point(-ne,r);else if(he(t[0]-e[0])>fe){var p=t[0]<e[0]?ne:-ne;r=a*p/2,i.point(-p,r),i.point(0,r),i.point(p,r)}else i.point(e[0],e[1])}function Da(t){var e=ge(t),a=2*we,i=e>0,r=he(e)>fe;function p(s,d,m,M){ba(M,t,a,m,s,d)}function v(s,d){return ge(s)*ge(d)>e}function f(s){var d,m,M,C,O;return{lineStart:function(){C=M=!1,O=1},point:function(S,I){var B=[S,I],k,R=v(S,I),n=i?R?0:g(S,I):R?g(S+(S<0?ne:-ne),I):0;if(!d&&(C=M=R)&&s.lineStart(),R!==M&&(k=w(d,B),(!k||Rn(d,k)||Rn(B,k))&&(B[2]=1)),R!==M)O=0,R?(s.lineStart(),k=w(B,d),s.point(k[0],k[1])):(k=w(d,B),s.point(k[0],k[1],2),s.lineEnd()),d=k;else if(r&&d&&i^R){var U;!(n&m)&&(U=w(B,d,!0))&&(O=0,i?(s.lineStart(),s.point(U[0][0],U[0][1]),s.point(U[1][0],U[1][1]),s.lineEnd()):(s.point(U[1][0],U[1][1]),s.lineEnd(),s.lineStart(),s.point(U[0][0],U[0][1],3)))}R&&(!d||!Rn(d,B))&&s.point(B[0],B[1]),d=B,M=R,m=n},lineEnd:function(){M&&s.lineEnd(),d=null},clean:function(){return O|(C&&M)<<1}}}function w(s,d,m){var M=qt(s),C=qt(d),O=[1,0,0],S=Un(M,C),I=Tn(S,S),B=S[0],k=I-B*B;if(!k)return!m&&s;var R=e*I/k,n=-e*B/k,U=Un(O,S),$=Cn(O,R),G=Cn(S,n);ro($,G);var V=U,j=Tn($,V),q=Tn(V,V),le=j*j-q*(Tn($,$)-1);if(!(le<0)){var oe=Gn(le),Q=Cn(V,(-j-oe)/q);if(ro(Q,$),Q=ho(Q),!m)return Q;var D=s[0],X=d[0],te=s[1],ce=d[1],J;X<D&&(J=D,D=X,X=J);var Pe=X-D,me=he(Pe-ne)<fe,ze=me||Pe<fe;if(!me&&ce<te&&(J=te,te=ce,ce=J),ze?me?te+ce>0^Q[1]<(he(Q[0]-D)<fe?te:ce):te<=Q[1]&&Q[1]<=ce:Pe>ne^(D<=Q[0]&&Q[0]<=X)){var ae=Cn(V,(-j+oe)/q);return ro(ae,$),[Q,ho(ae)]}}}function g(s,d){var m=i?t:ne-t,M=0;return s<-m?M|=1:s>m&&(M|=2),d<-m?M|=4:d>m&&(M|=8),M}return ki(v,f,p,i?[0,-t]:[-ne,t-ne])}function Aa(t,e,a,i,r,p){var v=t[0],f=t[1],w=e[0],g=e[1],s=0,d=1,m=w-v,M=g-f,C;if(C=a-v,!(!m&&C>0)){if(C/=m,m<0){if(C<s)return;C<d&&(d=C)}else if(m>0){if(C>d)return;C>s&&(s=C)}if(C=r-v,!(!m&&C<0)){if(C/=m,m<0){if(C>d)return;C>s&&(s=C)}else if(m>0){if(C<s)return;C<d&&(d=C)}if(C=i-f,!(!M&&C>0)){if(C/=M,M<0){if(C<s)return;C<d&&(d=C)}else if(M>0){if(C>d)return;C>s&&(s=C)}if(C=p-f,!(!M&&C<0)){if(C/=M,M<0){if(C>d)return;C>s&&(s=C)}else if(M>0){if(C<s)return;C<d&&(d=C)}return s>0&&(t[0]=v+s*m,t[1]=f+s*M),d<1&&(e[0]=v+d*m,e[1]=f+d*M),!0}}}}}var sn=1e9,An=-sn;function La(t,e,a,i){function r(g,s){return t<=g&&g<=a&&e<=s&&s<=i}function p(g,s,d,m){var M=0,C=0;if(g==null||(M=v(g,d))!==(C=v(s,d))||w(g,s)<0^d>0)do m.point(M===0||M===3?t:a,M>1?i:e);while((M=(M+d+4)%4)!==C);else m.point(s[0],s[1])}function v(g,s){return he(g[0]-t)<fe?s>0?0:3:he(g[0]-a)<fe?s>0?2:1:he(g[1]-e)<fe?s>0?1:0:s>0?3:2}function f(g,s){return w(g.x,s.x)}function w(g,s){var d=v(g,1),m=v(s,1);return d!==m?d-m:d===0?s[1]-g[1]:d===1?g[0]-s[0]:d===2?g[1]-s[1]:s[0]-g[0]}return function(g){var s=g,d=Li(),m,M,C,O,S,I,B,k,R,n,U,$={point:G,lineStart:le,lineEnd:oe,polygonStart:j,polygonEnd:q};function G(D,X){r(D,X)&&s.point(D,X)}function V(){for(var D=0,X=0,te=M.length;X<te;++X)for(var ce=M[X],J=1,Pe=ce.length,me=ce[0],ze,ae,xe=me[0],$e=me[1];J<Pe;++J)ze=xe,ae=$e,me=ce[J],xe=me[0],$e=me[1],ae<=i?$e>i&&(xe-ze)*(i-ae)>($e-ae)*(t-ze)&&++D:$e<=i&&(xe-ze)*(i-ae)<($e-ae)*(t-ze)&&--D;return D}function j(){s=d,m=[],M=[],U=!0}function q(){var D=V(),X=U&&D,te=(m=Ci(m)).length;(X||te)&&(g.polygonStart(),X&&(g.lineStart(),p(null,null,1,g),g.lineEnd()),te&&Pi(m,f,D,p,g),g.polygonEnd()),s=g,m=M=C=null}function le(){$.point=Q,M&&M.push(C=[]),n=!0,R=!1,B=k=NaN}function oe(){m&&(Q(O,S),I&&R&&d.rejoin(),m.push(d.result())),$.point=G,R&&s.lineEnd()}function Q(D,X){var te=r(D,X);if(M&&C.push([D,X]),n)O=D,S=X,I=te,n=!1,te&&(s.lineStart(),s.point(D,X));else if(te&&R)s.point(D,X);else{var ce=[B=Math.max(An,Math.min(sn,B)),k=Math.max(An,Math.min(sn,k))],J=[D=Math.max(An,Math.min(sn,D)),X=Math.max(An,Math.min(sn,X))];Aa(ce,J,t,e,a,i)?(R||(s.lineStart(),s.point(ce[0],ce[1])),s.point(J[0],J[1]),te||s.lineEnd(),U=!1):te&&(s.lineStart(),s.point(D,X),U=!1)}B=D,k=X,R=te}return $}}var Yo=t=>t,jt=1/0,$n=jt,pn=-jt,Bn=pn,Ko={point:Pa,lineStart:rn,lineEnd:rn,polygonStart:rn,polygonEnd:rn,result:function(){var t=[[jt,$n],[pn,Bn]];return pn=Bn=-($n=jt=1/0),t}};function Pa(t,e){t<jt&&(jt=t),t>pn&&(pn=t),e<$n&&($n=e),e>Bn&&(Bn=e)}function To(t){return function(e){var a=new xo;for(var i in t)a[i]=t[i];return a.stream=e,a}}function xo(){}xo.prototype={constructor:xo,point:function(t,e){this.stream.point(t,e)},sphere:function(){this.stream.sphere()},lineStart:function(){this.stream.lineStart()},lineEnd:function(){this.stream.lineEnd()},polygonStart:function(){this.stream.polygonStart()},polygonEnd:function(){this.stream.polygonEnd()}};function Co(t,e,a){var i=t.clipExtent&&t.clipExtent();return t.scale(150).translate([0,0]),i!=null&&t.clipExtent(null),xa(a,t.stream(Ko)),e(Ko.result()),i!=null&&t.clipExtent(i),t}function _i(t,e,a){return Co(t,function(i){var r=e[1][0]-e[0][0],p=e[1][1]-e[0][1],v=Math.min(r/(i[1][0]-i[0][0]),p/(i[1][1]-i[0][1])),f=+e[0][0]+(r-v*(i[1][0]+i[0][0]))/2,w=+e[0][1]+(p-v*(i[1][1]+i[0][1]))/2;t.scale(150*v).translate([f,w])},a)}function ka(t,e,a){return _i(t,[[0,0],e],a)}function _a(t,e,a){return Co(t,function(i){var r=+e,p=r/(i[1][0]-i[0][0]),v=(r-p*(i[1][0]+i[0][0]))/2,f=-p*i[0][1];t.scale(150*p).translate([v,f])},a)}function Ra(t,e,a){return Co(t,function(i){var r=+e,p=r/(i[1][1]-i[0][1]),v=-p*i[0][0],f=(r-p*(i[1][1]+i[0][1]))/2;t.scale(150*p).translate([v,f])},a)}var Jo=16,Oa=ge(30*we);function ei(t,e){return+e?Ua(t,e):Ia(t)}function Ia(t){return To({point:function(e,a){e=t(e,a),this.stream.point(e[0],e[1])}})}function Ua(t,e){function a(i,r,p,v,f,w,g,s,d,m,M,C,O,S){var I=g-i,B=s-r,k=I*I+B*B;if(k>4*e&&O--){var R=v+m,n=f+M,U=w+C,$=Gn(R*R+n*n+U*U),G=dn(U/=$),V=he(he(U)-1)<fe||he(p-d)<fe?(p+d)/2:fn(n,R),j=t(V,G),q=j[0],le=j[1],oe=q-i,Q=le-r,D=B*oe-I*Q;(D*D/k>e||he((I*oe+B*Q)/k-.5)>.3||v*m+f*M+w*C<Oa)&&(a(i,r,p,v,f,w,q,le,V,R/=$,n/=$,U,O,S),S.point(q,le),a(q,le,V,R,n,U,g,s,d,m,M,C,O,S))}}return function(i){var r,p,v,f,w,g,s,d,m,M,C,O,S={point:I,lineStart:B,lineEnd:R,polygonStart:function(){i.polygonStart(),S.lineStart=n},polygonEnd:function(){i.polygonEnd(),S.lineStart=B}};function I(G,V){G=t(G,V),i.point(G[0],G[1])}function B(){d=NaN,S.point=k,i.lineStart()}function k(G,V){var j=qt([G,V]),q=t(G,V);a(d,m,s,M,C,O,d=q[0],m=q[1],s=G,M=j[0],C=j[1],O=j[2],Jo,i),i.point(d,m)}function R(){S.point=I,i.lineEnd()}function n(){B(),S.point=U,S.lineEnd=$}function U(G,V){k(r=G,V),p=d,v=m,f=M,w=C,g=O,S.point=k}function $(){a(d,m,s,M,C,O,p,v,r,f,w,g,Jo,i),S.lineEnd=R,R()}return S}}var $a=To({point:function(t,e){this.stream.point(t*we,e*we)}});function Ba(t){return To({point:function(e,a){var i=t(e,a);return this.stream.point(i[0],i[1])}})}function Wa(t,e,a,i,r){function p(v,f){return v*=i,f*=r,[e+t*v,a-t*f]}return p.invert=function(v,f){return[(v-e)/t*i,(a-f)/t*r]},p}function ti(t,e,a,i,r,p){if(!p)return Wa(t,e,a,i,r);var v=ge(p),f=ye(p),w=v*t,g=f*t,s=v/t,d=f/t,m=(f*a-v*e)/t,M=(f*e+v*a)/t;function C(O,S){return O*=i,S*=r,[w*O-g*S+e,a-g*O-w*S]}return C.invert=function(O,S){return[i*(s*O-d*S+m),r*(M-d*O-s*S)]},C}function Fa(t){return Ha(function(){return t})()}function Ha(t){var e,a=150,i=480,r=250,p=0,v=0,f=0,w=0,g=0,s,d=0,m=1,M=1,C=null,O=Qo,S=null,I,B,k,R=Yo,n=.5,U,$,G,V,j;function q(D){return G(D[0]*we,D[1]*we)}function le(D){return D=G.invert(D[0],D[1]),D&&[D[0]*We,D[1]*We]}q.stream=function(D){return V&&j===D?V:V=$a(Ba(s)(O(U(R(j=D)))))},q.preclip=function(D){return arguments.length?(O=D,C=void 0,Q()):O},q.postclip=function(D){return arguments.length?(R=D,S=I=B=k=null,Q()):R},q.clipAngle=function(D){return arguments.length?(O=+D?Da(C=D*we):(C=null,Qo),Q()):C*We},q.clipExtent=function(D){return arguments.length?(R=D==null?(S=I=B=k=null,Yo):La(S=+D[0][0],I=+D[0][1],B=+D[1][0],k=+D[1][1]),Q()):S==null?null:[[S,I],[B,k]]},q.scale=function(D){return arguments.length?(a=+D,oe()):a},q.translate=function(D){return arguments.length?(i=+D[0],r=+D[1],oe()):[i,r]},q.center=function(D){return arguments.length?(p=D[0]%360*we,v=D[1]%360*we,oe()):[p*We,v*We]},q.rotate=function(D){return arguments.length?(f=D[0]%360*we,w=D[1]%360*we,g=D.length>2?D[2]%360*we:0,oe()):[f*We,w*We,g*We]},q.angle=function(D){return arguments.length?(d=D%360*we,oe()):d*We},q.reflectX=function(D){return arguments.length?(m=D?-1:1,oe()):m<0},q.reflectY=function(D){return arguments.length?(M=D?-1:1,oe()):M<0},q.precision=function(D){return arguments.length?(U=ei($,n=D*D),Q()):Gn(n)},q.fitExtent=function(D,X){return _i(q,D,X)},q.fitSize=function(D,X){return ka(q,D,X)},q.fitWidth=function(D,X){return _a(q,D,X)},q.fitHeight=function(D,X){return Ra(q,D,X)};function oe(){var D=ti(a,0,0,m,M,d).apply(null,e(p,v)),X=ti(a,i-D[0],r-D[1],m,M,d);return s=Ai(f,w,g),$=go(e,X),G=go(s,$),U=ei($,n),Q()}function Q(){return V=j=null,q}return function(){return e=t.apply(this,arguments),q.invert=e.invert&&le,oe()}}function Do(t,e){return[t,ha(ga((Ue+e)/2))]}Do.invert=function(t,e){return[t,2*Di(ma(e))-Ue]};function Ao(){return Na(Do).scale(961/Ne)}function Na(t){var e=Fa(t),a=e.center,i=e.scale,r=e.translate,p=e.clipExtent,v=null,f,w,g;e.scale=function(d){return arguments.length?(i(d),s()):i()},e.translate=function(d){return arguments.length?(r(d),s()):r()},e.center=function(d){return arguments.length?(a(d),s()):a()},e.clipExtent=function(d){return arguments.length?(d==null?v=f=w=g=null:(v=+d[0][0],f=+d[0][1],w=+d[1][0],g=+d[1][1]),s()):v==null?null:[[v,f],[w,g]]};function s(){var d=ne*i(),m=e(wa(e.rotate()).invert([0,0]));return p(v==null?[[m[0]-d,m[1]-d],[m[0]+d,m[1]+d]]:t===Do?[[Math.max(m[0]-d,v),f],[Math.min(m[0]+d,w),g]]:[[v,Math.max(m[1]-d,f)],[w,Math.min(m[1]+d,g)]])}return s()}function ni(t,e){return[t,e]}ni.invert=ni;const Vt={A:{id:"A",label:"Zona A",range:"0–15 km",flete:20},B:{id:"B",label:"Zona B",range:"15–30 km",flete:30},C:{id:"C",label:"Zona C",range:"30–45 km",flete:40},D:{id:"D",label:"Zona D",range:"+45 km",flete:null}},Ie={"la-libertad":{name:"La Libertad",capital:"Santa Tecla",km:32,minutes:37,zone:"B"},"santa-ana":{name:"Santa Ana",capital:"Santa Ana",km:28,minutes:32,zone:"C"},"san-salvador":{name:"San Salvador",capital:"San Salvador",km:47.8,minutes:49,zone:"C"},sonsonate:{name:"Sonsonate",capital:"Sonsonate",km:56.7,minutes:57,zone:"D"},ahuachapan:{name:"Ahuachapán",capital:"Ahuachapán",km:58.2,minutes:56,zone:"D"},cuscatlan:{name:"Cuscatlán",capital:"Cojutepeque",km:78.9,minutes:76,zone:"D"},"la-paz":{name:"La Paz",capital:"Zacatecoluca",km:96.3,minutes:107,zone:"D"},"san-vicente":{name:"San Vicente",capital:"San Vicente",km:101.9,minutes:98,zone:"D"},chalatenango:{name:"Chalatenango",capital:"Chalatenango",km:105.8,minutes:100,zone:"D"},cabanas:{name:"Cabañas",capital:"Sensuntepeque",km:125.4,minutes:130,zone:"D"},usulutan:{name:"Usulután",capital:"Usulután",km:153.3,minutes:174,zone:"D"},"san-miguel":{name:"San Miguel",capital:"San Miguel",km:177.8,minutes:168,zone:"D"},morazan:{name:"Morazán",capital:"San Francisco Gotera",km:207.3,minutes:194,zone:"D"},"la-union":{name:"La Unión",capital:"La Unión",km:223.1,minutes:206,zone:"D"}};function ar(t){var e;return((e=Ie[t])==null?void 0:e.zone)??null}function rr(t){var e;return((e=Ie[t])==null?void 0:e.km)??null}function Wn(t){var e;return((e=Vt[t])==null?void 0:e.flete)??null}const se={ink:"#0b1118",brand:"#2463d0",blueLight:"#4d8df5",cyan:"#7cc4ff",amber:"#e09a3e",stone:"#e9e6e1"},Se="'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif",wo="'Archivo', 'Inter', system-ui, sans-serif",On="'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",Ri=100,$t=2.4,Tt=.1,Re=$t+Tt,oi=.11,ii=t=>{var e;return(e=Vt[t])!=null&&e.flete?`$${Vt[t].flete}`:"Cotizar"},Ae=(t,e,a)=>Math.min(a,Math.max(e,t)),bo=t=>1-Math.pow(1-Ae(t,0,1),3),Gt=t=>(t=Ae(t,0,1),t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2),zt={blending:na,blendEquation:ta,blendSrc:oo,blendDst:oo,blendSrcAlpha:ea,blendDstAlpha:oo},Le=(t,e,a,i)=>t+(e-t)*(1-Math.exp(-a*i)),ai="svm-styles-v1";function Oi(){if(document.getElementById(ai))return;const t=document.createElement("style");t.id=ai,t.textContent=`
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
.svm-q i{width:8px;height:8px;border-radius:50%;background:${se.amber};box-shadow:0 0 0 3px rgba(224,154,62,.25),0 0 12px ${se.amber};flex:none;animation:svm-blink 2.2s ease-in-out infinite}
.svm-anchor{display:flex;align-items:center;gap:7px;padding:5px 9px 5px 6px;border-radius:8px;background:rgba(11,17,24,.72);border:1px solid rgba(255,255,255,.12);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);font:600 11px/1 ${Se};color:#fff}
.svm-anchor em{font-style:normal;font:700 8.5px/1 ${Se};letter-spacing:.14em;text-transform:uppercase;color:${se.ink};background:${se.amber};padding:4px 5px;border-radius:4px}
@keyframes svm-blink{0%,100%{box-shadow:0 0 0 3px rgba(224,154,62,.25),0 0 12px ${se.amber}}50%{box-shadow:0 0 0 6px rgba(224,154,62,.08),0 0 18px ${se.amber}}}
.svm-pop{position:absolute;left:0;top:0;pointer-events:none;opacity:0;transform:translate3d(-9999px,0,0);transition:opacity .18s ease;will-change:transform,opacity;z-index:5}
.svm-pop.svm-on{opacity:1}
.svm-card{min-width:228px;max-width:270px;padding:14px 15px 13px;border-radius:14px;background:linear-gradient(180deg,rgba(20,32,46,.92),rgba(11,17,24,.92));border:1px solid rgba(255,255,255,.1);box-shadow:0 18px 50px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.06);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}
.svm-k{font:600 9.5px/1 ${Se};letter-spacing:.16em;text-transform:uppercase;color:rgba(255,255,255,.5);display:flex;align-items:center;gap:7px}
.svm-t{font:700 17px/1.15 ${wo};color:#fff;margin-top:8px;letter-spacing:-.005em}
.svm-sub{font:500 11.5px/1.3 ${Se};color:${se.amber};margin-top:4px}
.svm-grid{display:grid;grid-template-columns:repeat(3,auto);gap:10px 16px;margin-top:12px;padding-top:11px;border-top:1px solid rgba(255,255,255,.08)}
.svm-grid span{display:block;font:500 9.5px/1 ${Se};letter-spacing:.08em;text-transform:uppercase;color:rgba(255,255,255,.45);margin-bottom:6px}
.svm-grid b{font:600 14px/1 ${On};color:#fff;letter-spacing:-.02em}
.svm-grid b.svm-amber{color:${se.amber}}
.svm-chip{display:inline-flex;align-items:center;justify-content:center;font:700 9px/1 ${Se};letter-spacing:.12em;text-transform:uppercase;padding:4px 6px;border-radius:5px;color:#fff;background:rgba(77,141,245,.22);border:1px solid rgba(124,196,255,.35)}
.svm-chip.z-A{background:rgba(36,99,208,.55);border-color:rgba(124,196,255,.6)}
.svm-chip.z-B{background:rgba(36,99,208,.35)}
.svm-chip.z-C{background:rgba(77,141,245,.16)}
.svm-chip.z-D{background:rgba(224,154,62,.16);border-color:rgba(224,154,62,.45);color:#f3c88d}
.svm-tip{padding:10px 12px 10px;border-radius:11px;background:rgba(11,17,24,.88);border:1px solid rgba(255,255,255,.1);box-shadow:0 12px 34px rgba(0,0,0,.5);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);min-width:170px}
.svm-tip .svm-t{font-size:14.5px;margin-top:6px}
.svm-row{display:flex;align-items:center;gap:8px;margin-top:8px;font:500 11.5px/1 ${Se};color:rgba(255,255,255,.6)}
.svm-mono{font-family:${On};color:#fff;font-size:12px}
.svm-row .svm-amber{color:${se.amber};font-family:${On};font-size:12px}
.svm-hint{margin-top:8px;font:500 10.5px/1 ${Se};color:rgba(124,196,255,.85)}
@media (max-width:640px){.svm-card{min-width:200px;padding:12px 13px}.svm-t{font-size:15px}.svm-grid b{font-size:13px}.svm-q{font-size:11px;padding:6px 9px 6px 8px}.svm-q b{font-size:11.5px}}
@media (prefers-reduced-motion:reduce){.svm-q i{animation:none}.svm-lbl,.svm-pop{transition:none}}
`,document.head.appendChild(t)}function Ii(t){const e=[];for(const r of t){const p=e[e.length-1];(!p||Math.hypot(r[0]-p[0],r[1]-p[1])>1e-4)&&e.push(r)}const a=e[0],i=e[e.length-1];return e.length>1&&Math.hypot(a[0]-i[0],a[1]-i[1])<1e-4&&e.pop(),e}function Lo(t){let e=0;for(let a=0,i=t.length;a<i;a++){const r=t[a],p=t[(a+1)%i];e+=r[0]*p[1]-p[0]*r[1]}return e/2}function Fn(t,e){const a=t.length,i=Lo(t)>0?1:-1,r=new Array(a);for(let p=0;p<a;p++){const v=t[(p-1+a)%a],f=t[p],w=t[(p+1)%a];let g=f[0]-v[0],s=f[1]-v[1],d=w[0]-f[0],m=w[1]-f[1];const M=Math.hypot(g,s)||1,C=Math.hypot(d,m)||1;g/=M,s/=M,d/=C,m/=C;const O=-s*i,S=g*i,I=-m*i,B=d*i;let k=O+I,R=S+B;const n=Math.hypot(k,R);n<1e-6?(k=O,R=S):(k/=n,R/=n);const U=Math.max(k*O+R*S,.4),$=e/U;r[p]=[f[0]+k*$,f[1]+R*$]}return r}function Ui(t){let e=0,a=0,i=0;for(let r=0,p=t.length;r<p;r++){const v=t[r],f=t[(r+1)%p],w=v[0]*f[1]-f[0]*v[1];e+=w,a+=(v[0]+f[0])*w,i+=(v[1]+f[1])*w}return e/=2,[a/(6*e),i/(6*e)]}function $i(t,e){const a=t.length,i=new Float32Array(a);for(let m=1;m<a;m++)i[m]=i[m-1]+Math.hypot(t[m][0]-t[m-1][0],t[m][1]-t[m-1][1]);const r=i[a-1]||1,p=e/2,v=new Float32Array(a*2*3),f=new Float32Array(a*2),w=new Float32Array(a*2),g=new Float32Array(a*2);for(let m=0;m<a;m++){const M=t[m],C=t[Math.max(0,m-1)],O=t[Math.min(a-1,m+1)];let S=0,I=0;const B=(n,U)=>{const $=U[0]-n[0],G=U[1]-n[1],V=Math.hypot($,G)||1;return[-G/V,$/V]};if(m>0){const n=B(C,M);S+=n[0],I+=n[1]}if(m<a-1){const n=B(M,O);S+=n[0],I+=n[1]}let k=Math.hypot(S,I)||1;S/=k,I/=k;let R=1;if(m>0&&m<a-1){const n=B(M,O);R=1/Math.max(.55,S*n[0]+I*n[1])}for(let n=0;n<2;n++){const U=n===0?-1:1,$=m*2+n;v[$*3]=M[0]+S*p*R*U,v[$*3+1]=0,v[$*3+2]=M[1]+I*p*R*U,f[$]=i[m]/r,w[$]=U,g[$]=i[m]}}const s=[];for(let m=0;m<a-1;m++){const M=m*2,C=M+1,O=M+2,S=M+3;s.push(M,O,C,C,O,S)}const d=new Si;return d.setAttribute("position",new Sn(v,3)),d.setAttribute("aT",new Sn(f,1)),d.setAttribute("aSide",new Sn(w,1)),d.setAttribute("aD",new Sn(g,1)),d.setIndex(s),{geometry:d,cum:i,total:r}}function ri(t){const e=[],a=[],i=[];for(const{geo:p,color:v}of t){const f=p.index?p.toNonIndexed():p,w=new pe(v),g=f.attributes.position.array,s=f.attributes.normal.array;for(let d=0;d<g.length;d++)e.push(g[d]),a.push(s[d]);for(let d=0;d<g.length/3;d++)i.push(w.r,w.g,w.b);f.dispose(),f!==p&&p.dispose()}const r=new Si;return r.setAttribute("position",new ln(e,3)),r.setAttribute("normal",new ln(a,3)),r.setAttribute("color",new ln(i,3)),r}function at(t,e,a,i,r,p){const v=new pi(t,e,a);return v.translate(i,r,p),v}const Ga={chassis:"#2a3542",cab:se.stone,glass:"#8fd0ff",roof:"#ffffff",bedFloor:"#b46f22",bedSide:se.amber,bedBack:"#c9852f",bedFront:"#d38d34",wheel:"#0d1117",load:"#cfc7b8"};function Bi(t=Ga){const e=[{geo:at(1,.1,.36,0,.13,0),color:t.chassis},{geo:at(.27,.27,.37,.36,.32,0),color:t.cab},{geo:at(.03,.12,.31,.5,.36,0),color:t.glass},{geo:at(.2,.05,.38,.37,.47,0),color:t.roof},{geo:at(.62,.05,.4,-.15,.2,0),color:t.bedFloor},{geo:at(.62,.22,.04,-.15,.32,.18),color:t.bedSide},{geo:at(.62,.22,.04,-.15,.32,-.18),color:t.bedSide},{geo:at(.04,.22,.4,-.45,.32,0),color:t.bedBack},{geo:at(.05,.28,.4,.15,.35,0),color:t.bedFront}];for(const r of[.33,-.12,-.33])for(const p of[.17,-.17]){const v=new un(.085,.085,.07,10);v.rotateX(Math.PI/2),v.translate(r,.085,p),e.push({geo:v,color:t.wheel})}const a=new un(0,.26,.16,6,1);a.scale(1.25,1,.7),a.translate(-.15,.48,0);const i=ri([{geo:a,color:t.load}]);return{body:ri(e),load:i}}const Wi=`
attribute float aT; attribute float aSide; attribute float aD;
varying float vT; varying float vSide; varying float vD;
void main(){ vT=aT; vSide=aSide; vD=aD; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,qa=`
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
}`,Ft="varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",ja=`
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
void main(){ float d = length(vUv-0.5)*2.0; float a = pow(max(1.0-d,0.0), uPow); gl_FragColor = vec4(uCol*a*uOpacity,1.0); }`,Va=`
uniform vec3 uCol; uniform float uOpacity; uniform float uTime; varying vec2 vUv;
void main(){
  float a = pow(1.0 - vUv.y, 2.2);
  float flick = 0.85 + 0.15*sin(uTime*3.0 + vUv.y*14.0);
  float edge = 1.0 - abs(vUv.x*2.0-1.0);
  gl_FragColor = vec4(uCol*a*flick*uOpacity*(0.35+0.65*edge),1.0);
}`,Fi="varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.0); }",Za="varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.0); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }",Xa=`
uniform float uOpacity; uniform vec3 uCol; varying vec3 vW;
void main(){
  vec2 g = vW.xz/5.0; vec2 f = abs(fract(g-0.5)-0.5)/fwidth(g);
  float line = 1.0 - min(min(f.x,f.y),1.0);
  vec2 G = vW.xz/25.0; vec2 F = abs(fract(G-0.5)-0.5)/fwidth(G);
  float major = 1.0 - min(min(F.x,F.y),1.0);
  float fade = exp(-length(vW.xz*vec2(0.85,1.25))/52.0);
  gl_FragColor = vec4(uCol*(line*0.35+major*0.6)*fade*uOpacity,1.0);
}`;function sr(t,e={}){var on,an;const a={mode:"routes",intro:!0,labels:!0,geoUrl:new URL("data/sv-departamentos.geojson",document.baseURI).href,routesUrl:new URL("data/rutas.json",document.baseURI).href,...e},i=a.mode==="select"?"select":"routes";if(a.theme==="light"&&i==="routes")return or(t,a);const r=((on=window.matchMedia)==null?void 0:on.call(window,"(prefers-reduced-motion: reduce)").matches)??!1,p=((an=window.matchMedia)==null?void 0:an.call(window,"(max-width: 760px), (pointer: coarse)").matches)??!1,v=!r;if(Oi(),!Hi())return Ni(t,a,i);getComputedStyle(t).position==="static"&&(t.style.position="relative");const f=document.createElement("div");f.className="svm-root svm-mode-"+i;const w=document.createElement("div");w.className="svm-layer";const g=document.createElement("div");g.className="svm-pop",w.appendChild(g);const s=new mi({antialias:!0,alpha:!0,powerPreference:"high-performance"});s.setClearColor(0,0),s.outputColorSpace=cn,s.toneMapping=Qi,s.toneMappingExposure=1.05,s.shadowMap.enabled=!0,s.shadowMap.type=Yi;const d=1.5;s.setPixelRatio(Math.min(window.devicePixelRatio||1,d)),f.appendChild(s.domElement),f.appendChild(w),t.appendChild(f),s.domElement.setAttribute("aria-label",i==="routes"?"Mapa 3D de rutas de entrega de Cantera JOB en El Salvador":"Mapa de El Salvador para seleccionar departamento"),s.domElement.setAttribute("role","img");const m=new Eo,M=new hi(s),C=M.fromScene(new zi,.04).texture;m.environment=C;const O=new vi(i==="routes"?26:24,1,1,2e3);m.add(new gi(13624319,725272,.3));const S=new kn(16777215,1.35);S.position.set(-38,90,-30),S.castShadow=!0,S.shadow.mapSize.set(p?1024:2048,p?1024:2048),Object.assign(S.shadow.camera,{left:-64,right:64,top:44,bottom:-44,near:10,far:220}),S.shadow.bias=-6e-4,S.shadow.normalBias=.03,S.shadow.radius=4,m.add(S);const I=new kn(8176895,.9);I.position.set(30,25,-70),m.add(I);const B=new kn(16769727,.35);B.position.set(40,30,60),m.add(B);const k=new ht;m.add(k);const R={uTime:{value:0},uQ:{value:new Ht},uMotion:{value:v?1:0}},n={ready:!1,destroyed:!1,visible:!1,tabVisible:!document.hidden,raf:0,last:0,time:0,introDone:!1,introT:-1,deptIntroT:-1,focus:null,hoverDept:null,hoverRoute:null,selected:null,pointer:{x:0,y:0,nx:0,ny:0,inside:!1,dirty:!1,touch:!1},parallax:{x:0,y:0},size:{w:1,h:1},statsKey:"",statsT:0,pending:[]},U=new Map,$=[],G=[],V=[];let j=null,q=null,le=null;const oe={},Q=[];let D=null,X=null,te=[0,0];const ce=new wi,J=new re,Pe=new Mo,me=new bi,ze=new re,ae=new re(0,1,0),xe=(h,T)=>{const x=X([h,T]);return[x[0]-te[0],x[1]-te[1]]},$e=i==="routes"?["#2c6ce2","#22529f","#1d4177","#19335b","#162a45"]:["#1f3a5a","#1d3654","#1b324e","#1a2f49","#192c45"];function st(h){var x;if(h==="la-libertad")return 0;const T=((x=Ie[h])==null?void 0:x.km)??999;return T<50?1:T<60?2:T<110?3:4}function qn(h){const T=new Ve({color:h,roughness:.7,metalness:.05,envMapIntensity:.22}),x={value:0},_={value:0},N={value:0};return T.userData={uHl:x,uSel:_,uDim:N,base:new pe(h)},T.onBeforeCompile=o=>{o.uniforms.uTime=R.uTime,o.uniforms.uQ=R.uQ,o.uniforms.uMotion=R.uMotion,o.uniforms.uHl=T.userData.uHl,o.uniforms.uSel=T.userData.uSel,o.uniforms.uDim=T.userData.uDim,o.uniforms.uSonar={value:i==="routes"?1:.35},o.vertexShader=o.vertexShader.replace("#include <common>",`#include <common>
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
          totalEmissiveRadiance += glowC * uHl * 0.07 + vec3(0.08, 0.26, 0.80) * uSel * 0.2;`)},T.customProgramCacheKey=()=>"svm-cap-"+i,T}function Dt(h){const T=new pe(h).multiplyScalar(.42),x=new Ve({color:T,roughness:.55,metalness:.15,envMapIntensity:.35}),_={value:0},N={value:0};return x.userData={uHl:_,uSel:N,base:T.clone()},x.onBeforeCompile=o=>{o.uniforms.uHl=_,o.uniforms.uSel=N,o.vertexShader=o.vertexShader.replace("#include <common>",`#include <common>
varying float vLy;`).replace("#include <project_vertex>",`#include <project_vertex>
vLy = position.y;`),o.fragmentShader=o.fragmentShader.replace("#include <common>",`#include <common>
varying float vLy; uniform float uHl; uniform float uSel;`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
          float topF = smoothstep(${($t*.35).toFixed(3)}, ${($t+Tt).toFixed(3)}, vLy);
          totalEmissiveRadiance += vec3(0.24,0.5,1.0) * topF * (0.08 + uHl*0.22 + uSel*0.45);`)},x.customProgramCacheKey=()=>"svm-side",x}function jn(h,T){var P;const x=[];for(const y of h.features){const u=y.geometry.type==="Polygon"?[y.geometry.coordinates]:y.geometry.coordinates;for(const L of u)for(const A of L[0])x.push(A)}X=Ao().fitWidth(Ri,{type:"MultiPoint",coordinates:x});let _=1e9,N=-1e9,o=1e9,l=-1e9;for(const y of x){const u=X(y);_=Math.min(_,u[0]),N=Math.max(N,u[0]),o=Math.min(o,u[1]),l=Math.max(l,u[1])}te=[(_+N)/2,(o+l)/2],D={minX:_-te[0],maxX:N-te[0],minZ:o-te[1],maxZ:l-te[1]};const c=xe(T.origin.lon,T.origin.lat);R.uQ.value.set(c[0],c[1]);for(const y of h.features){const u=y.properties.id,L=y.properties.name||((P=Ie[u])==null?void 0:P.name)||u,A=st(u),b=$e[A],z=qn(b),W=Dt(b),Z=new Nn({color:new pe(se.cyan),linewidth:p?.9:1.1,transparent:!0,opacity:i==="routes"?.38:.3,depthWrite:!1}),K=new ht;K.userData.id=u;const H=[],F=y.geometry.type==="Polygon"?[y.geometry.coordinates]:y.geometry.coordinates;let ee=0,Y=[0,0];for(const Ee of F){const be=Ii(Ee[0].map(Be=>xe(Be[0],Be[1])));if(be.length<3)continue;const _e=Math.abs(Lo(be)),ke=_e<3,ft=ke?oi*.35:oi,Oe=Fn(be.map(Be=>[Be[0],-Be[1]]),ft),dt=new yi(Oe.map(Be=>new Ht(Be[0],Be[1]))),pt=new xi(dt,ke?{depth:$t,bevelEnabled:!1,curveSegments:1}:{depth:$t,bevelEnabled:!0,bevelThickness:Tt,bevelSize:Tt,bevelOffset:-Tt,bevelSegments:2,curveSegments:1});ke&&pt.translate(0,0,Tt*0),pt.rotateX(-Math.PI/2),Q.push(pt);const St=new ie(pt,[z,W]);St.castShadow=!0,St.receiveShadow=!0,St.userData.id=u,K.add(St),H.push(St);const bn=ke?Oe:Fn(Oe,Tt),Mt=(ke?$t:Re)+.035,It=[];for(const Be of bn.concat([bn[0]]))It.push(Be[0],Mt,-Be[1]);const mt=new zo;mt.setPositions(It),Q.push(mt);const Et=new Ei(mt,Z);Et.computeLineDistances(),Et.renderOrder=1,K.add(Et),_e>ee&&(ee=_e,Y=Ui(be))}const ue={"la-libertad":[.6,2.2],"san-salvador":[.4,-.6],"la-union":[-1.2,-.6],usulutan:[0,-1.2],"la-paz":[0,.5]};ue[u]&&(Y[0]+=ue[u][0],Y[1]+=ue[u][1]),k.add(K),Q.push(z,W,Z);const de={id:u,name:L,group:K,capMat:z,sideMat:W,edgeMat:Z,meshes:H,tier:A,lift:0,liftT:0,grow:1,labelPt:Y};U.set(u,de),a.labels&&Pt({kind:"dept",id:u,html:L,pos:new re(Y[0],Re+.2,Y[1]),prio:i==="select"?60:20})}[...U.values()].sort((y,u)=>Math.hypot(y.labelPt[0]-c[0],y.labelPt[1]-c[1])-Math.hypot(u.labelPt[0]-c[0],u.labelPt[1]-c[1])).forEach((y,u)=>{y.growDelay=u*.07}),At(),Zn(c,T.origin),i==="routes"&&(Xn(T),v&&Lt())}function At(){const h=new ie(new rt(260,180),new Ji({opacity:.55,depthWrite:!1}));h.rotation.x=-Math.PI/2,h.position.y=-.12,h.receiveShadow=!0,h.renderOrder=-2,k.add(h),Q.push(h.geometry,h.material);const T=new He({vertexShader:Za,fragmentShader:Xa,transparent:!0,depthWrite:!1,...zt,uniforms:{uOpacity:{value:i==="routes"?.16:.1},uCol:{value:new pe(se.cyan)}}}),x=new ie(new rt(260,180),T);x.rotation.x=-Math.PI/2,x.position.y=-.16,x.renderOrder=-3,k.add(x),Q.push(x.geometry,T);const _=new ie(new rt(150,95),new He({vertexShader:Ft,fragmentShader:lo,transparent:!0,depthWrite:!1,...zt,uniforms:{uCol:{value:new pe("#1f5fd0")},uOpacity:{value:.22},uPow:{value:2.2}}}));_.rotation.x=-Math.PI/2,_.position.y=-.2,_.renderOrder=-4,k.add(_),Q.push(_.geometry,_.material)}function Vn(h,T,x,_){const N=new ie(new rt(h,h),new He({vertexShader:Ft,fragmentShader:lo,transparent:!0,depthWrite:!1,depthTest:!1,...zt,uniforms:{uCol:{value:new pe(T)},uOpacity:{value:x},uPow:{value:_}}}));return N.rotation.x=-Math.PI/2,Q.push(N.geometry,N.material),N}function mn(h,T,x,_,N,o,l=0){const c=new ie(new rt(h,h),new He({vertexShader:Ft,fragmentShader:ja,transparent:!0,depthWrite:!1,depthTest:!1,...zt,uniforms:{uTime:R.uTime,uSpeed:{value:_},uPhase:{value:l},uCol:{value:new pe(T)},uOpacity:{value:x},uCount:{value:N},uCore:{value:o}}}));return c.rotation.x=-Math.PI/2,Q.push(c.geometry,c.material),c}function Zn(h,T){const x=new ht;x.position.set(h[0],Re,h[1]);const _=Vn(i==="routes"?9:6,se.amber,.38,2.8);_.position.y=.06,_.renderOrder=4,x.add(_);const N=mn(i==="routes"?13:8,se.amber,v?1:.6,v?.32:0,3,.9);N.position.y=.08,N.renderOrder=4,x.add(N);const o=new un(.62,.78,.55,6);o.translate(0,.28,0);const l=new Ve({color:se.amber,emissive:new pe(se.amber),emissiveIntensity:.65,roughness:.35,metalness:.2}),c=new ie(o,l);c.castShadow=!0,x.add(c);const E=new un(.34,.5,.3,6);E.translate(0,.7,0);const P=new ie(E,new Ve({color:"#fff4e2",emissive:new pe("#ffcf8a"),emissiveIntensity:.9,roughness:.3}));x.add(P);const y=i==="routes"?9:5,u=new un(.42,.42,y,24,1,!0);u.translate(0,y/2+.3,0);const L=new He({vertexShader:Ft,fragmentShader:Va,transparent:!0,depthWrite:!1,...zt,side:fo,uniforms:{uCol:{value:new pe(se.amber)},uOpacity:{value:.75},uTime:R.uTime}}),A=new ie(u,L);A.renderOrder=5,x.add(A),Q.push(o,l,E,P.material,u,L),k.add(x),Object.assign(oe,{group:x,hex:c,beam:A,beamM:L,rings:N,glow:_,pos:h}),Pt({kind:"quarry",html:'<div class="svm-q"><i></i><b>Cantera JOB</b><span>· Ciudad Arce</span></div>',pos:new re(h[0],Re+(i==="routes"?2.4:1.6),h[1]),prio:1e3,anchor:"topleft"})}function Xn(h){[...h.routes].sort((x,_)=>x.km-_.km).forEach((x,_)=>{const N=x.coordinates.map(ee=>xe(ee[0],ee[1])),{geometry:o,cum:l,total:c}=$i(N,p?1.15:.95),E=new He({vertexShader:Wi,fragmentShader:qa,transparent:!0,depthWrite:!1,depthTest:!1,...zt,side:fo,uniforms:{uTime:R.uTime,uMotion:R.uMotion,uDraw:{value:v?0:1},uOpacity:{value:1},uHl:{value:0},uLen:{value:c},uPhase:{value:_*.137%1},uCol:{value:new pe(x.anchor?"#9fd4ff":se.blueLight)},uPulse:{value:new pe(se.amber)}}}),P=new ie(o,E);P.position.y=Re+.06,P.renderOrder=2,k.add(P),Q.push(o,E);const y=xe(x.dest[0],x.dest[1]),u=N[N.length-1],L=[u[0],u[1]],A=new ht;A.position.set(L[0],Re,L[1]);const b=mn(x.anchor?5:3.2,x.anchor?se.amber:se.cyan,x.anchor?.9:.55,v?x.anchor?.38:.22:0,x.anchor?2:1,.8,_*.31%1);b.position.y=.07,b.renderOrder=3,A.add(b);const z=new oa(x.anchor?.3:.2,16,12);z.translate(0,.32,0);const W=new Wt({color:x.anchor?"#ffd9a3":"#e6f4ff"}),Z=new ie(z,W);A.add(Z),Q.push(z,W),k.add(A);const K=.9+_*.17,H=.55+1.1*Math.sqrt(c/70),F={data:x,mesh:P,mat:E,pts:N,cum:l,total:c,pin:A,pinRing:b,dot:Z,startAt:K,drawDur:H,opacity:1,hl:0,drawn:!v,dest:y};$.push(F),a.labels&&(F.label=Pt({kind:"dest",id:x.id,html:x.anchor?'<div class="svm-anchor"><em>Cliente ancla</em>Condado Quetzal</div>':x.name,pos:new re(L[0],Re+(x.anchor?.8:.5),L[1]),prio:x.anchor?500:x.zone==="D"&&x.km>60?40:10,anchor:x.anchor?"topright":"right",route:F}))})}function Lt(){const h=a.trucks??(p?12:30),T=$.map(A=>A),x=$.find(A=>A.data.anchor),_=[];x&&_.push(x,x);const N=[...$].sort((A,b)=>b.total-A.total);let o=0;for(;T.length+_.length<h;)_.push(N[o%Math.min(8,N.length)]),o++;const l=T.concat(_).slice(0,h),c=Bi();Q.push(c.body,c.load);const E=new Ve({vertexColors:!0,roughness:.45,metalness:.15,emissive:new pe("#1a1408"),envMapIntensity:.9}),P=new Ve({vertexColors:!0,roughness:.9,metalness:0});j=new Nt(c.body,E,l.length),q=new Nt(c.load,P,l.length),j.castShadow=!p,j.renderOrder=6,q.renderOrder=6,j.frustumCulled=!1,q.frustumCulled=!1;const y=new rt(1,1);y.rotateX(-Math.PI/2);const u=new He({vertexShader:Fi,fragmentShader:lo,transparent:!0,depthWrite:!1,depthTest:!1,...zt,uniforms:{uCol:{value:new pe(se.amber)},uOpacity:{value:.75},uPow:{value:2.6}}});le=new Nt(y,u,l.length),le.renderOrder=5,le.frustumCulled=!1,Q.push(E,P,y,u),k.add(le,j,q);const L=new Map;l.forEach((A,b)=>{const z=L.get(A)||0;L.set(A,z+1);const W=Ae(A.total/4.2,3.2,17),Z=1.1,K=2*W+2*Z;V.push({r:A,oneWay:W,pause:Z,period:K,offset:(z*.37+b*.618%1)*K,vis:0,moving:!1,yaw:0})})}function Pt(h){var _;const T=document.createElement("div");T.className="svm-lbl "+(h.kind==="dept"?"svm-dept":h.kind==="dest"&&!((_=h.route)!=null&&_.data.anchor)?"svm-dest":""),T.innerHTML=h.html,w.insertBefore(T,g);const x={...h,el:T,w:0,h:0,x:-1e4,y:-1e4,on:!1,force:!1,hide:!1};return G.push(x),x}function Qn(){const{w:h,h:T}=n.size,x=[],_=o=>o.prio+(o.force?2e3:0)+(n.focus&&o.route&&o.route.data.zone===n.focus?100:0),N=G.slice().sort((o,l)=>_(l)-_(o));for(const o of N){o.w||(o.w=o.el.offsetWidth,o.h=o.el.offsetHeight);let l=!o.hide&&(n.introDone||!v||o.kind==="quarry"||o.kind==="dept");if(o.kind==="dept"){const u=U.get(o.id);u&&u.grow<.6&&(l=!1)}if(o.kind==="dest"&&o.route){o.route.drawn||(l=!1),o.route.opacity<.5&&(l=!1);const u=n.focus&&o.route.data.zone===n.focus;o.prio<=10&&!o.force&&!u&&(l=!1)}if(J.copy(o.pos),o.kind==="dept"){const u=U.get(o.id);J.y=(Re+.2)*((u==null?void 0:u.grow)??1)+((u==null?void 0:u.lift)??0)}J.project(O);let c=(J.x*.5+.5)*h,E=(-J.y*.5+.5)*T;o.anchor==="bottom"?(c-=o.w/2,E-=o.h):o.anchor==="topleft"?(c-=o.w-18,E-=o.h+6):o.anchor==="topright"?(c+=6,E-=o.h+4):o.anchor==="right"?(c+=9,E-=o.h/2):(c-=o.w/2,E-=o.h/2);const P=3,y=[c-P,E-P,c+o.w+P,E+o.h+P];if(l&&J.z<1){for(const u of x)if(y[0]<u[2]&&y[2]>u[0]&&y[1]<u[3]&&y[3]>u[1]){l=!1;break}(y[0]<0||y[2]>h||y[1]<0||y[3]>T)&&(l=o.kind==="quarry")}else l=!1;l&&x.push(y),(Math.abs(c-o.x)>.25||Math.abs(E-o.y)>.25)&&(o.x=c,o.y=E,o.el.style.transform=`translate3d(${c.toFixed(1)}px,${E.toFixed(1)}px,0)`),l!==o.on&&(o.on=l,o.el.classList.toggle("svm-on",l))}}const Me=i==="routes"?{polar:et.degToRad(p?36:40),az:et.degToRad(p?-8:-16),margin:p?.015:.03,shiftZ:0}:{polar:et.degToRad(24),az:et.degToRad(-6),margin:.03,shiftZ:0};let vt=150;const Ge=new re;function nt(h,T,x){O.position.set(Ge.x+x*Math.sin(h)*Math.sin(T),Ge.y+x*Math.cos(h),Ge.z+x*Math.sin(h)*Math.cos(T)),O.lookAt(Ge)}const hn={...Me};function ve(){if(!D)return;const h=O.aspect<1.1;Me.az=h?et.degToRad(i==="routes"?-26:-20):hn.az,Me.polar=h?et.degToRad(i==="routes"?44:34):hn.polar,Ge.set((D.minX+D.maxX)/2,0,(D.minZ+D.maxZ)/2+Me.shiftZ);const T=[];for(const o of[D.minX,D.maxX])for(const l of[D.minZ,D.maxZ])for(const c of[-.2,Re+1])T.push(new re(o,c,l));for(const o of U.values())for(const l of o.meshes){const c=l.geometry.attributes.position.array;for(let E=0;E<c.length;E+=3*37)T.push(new re(c[E],c[E+1]>.5?Re:0,c[E+2]))}const x=1-Me.margin*2,_=new re,N=new re;for(let o=0;o<3;o++){let l=10,c=1500;for(let W=0;W<36;W++){const Z=(l+c)/2;nt(Me.polar,Me.az,Z),O.updateMatrixWorld();let K=9,H=-9,F=9,ee=-9;for(const Y of T)J.copy(Y).project(O),K=Math.min(K,J.x),H=Math.max(H,J.x),F=Math.min(F,J.y),ee=Math.max(ee,J.y);(H-K)/2<=x&&(ee-F)/2<=x?c=Z:l=Z}vt=c,nt(Me.polar,Me.az,vt),O.updateMatrixWorld();let E=9,P=-9,y=9,u=-9;for(const W of T)J.copy(W).project(O),E=Math.min(E,J.x),P=Math.max(P,J.x),y=Math.min(y,J.y),u=Math.max(u,J.y);const L=(E+P)/2,A=(y+u)/2,b=Math.tan(et.degToRad(O.fov/2))*vt,z=b*O.aspect;_.setFromMatrixColumn(O.matrixWorld,0),_.y=0,_.normalize(),N.set(-Math.sin(Me.az),0,-Math.cos(Me.az)),Ge.addScaledVector(_,L*z),Ge.addScaledVector(N,A*b/Math.cos(Me.polar))}nt(Me.polar,Me.az,vt)}function ot(){const h=Math.max(1,t.clientWidth),T=Math.max(1,t.clientHeight);n.size={w:h,h:T},s.setPixelRatio(Math.min(window.devicePixelRatio||1,d)),s.setSize(h,T,!1),O.aspect=h/T,O.updateProjectionMatrix();for(const x of U.values())x.edgeMat.resolution.set(h,T);ve();for(const x of G)x.w=0;n.ready&&Jt(0)}function Ze(h){const T=s.domElement.getBoundingClientRect();n.pointer.x=h.clientX-T.left,n.pointer.y=h.clientY-T.top,n.pointer.nx=n.pointer.x/T.width*2-1,n.pointer.ny=-(n.pointer.y/T.height)*2+1,n.pointer.inside=!0,n.pointer.dirty=!0}const gt=h=>{n.pointer.touch=h.pointerType==="touch",!n.pointer.touch&&Ze(h)},vn=()=>{n.pointer.inside=!1,n.pointer.dirty=!0};let Xe=null;const Fe=h=>{Xe={x:h.clientX,y:h.clientY,t:performance.now()}},Zt=h=>{if(!Xe)return;const T=Math.hypot(h.clientX-Xe.x,h.clientY-Xe.y),x=performance.now()-Xe.t;Xe=null,!(T>10||x>600)&&(Ze(h),n.pointer.touch=h.pointerType==="touch",Xt(!0),i==="select"&&n.hoverDept&&_t(n.hoverDept,!0))},qe=s.domElement;qe.addEventListener("pointermove",gt),qe.addEventListener("pointerleave",vn),qe.addEventListener("pointerdown",Fe),qe.addEventListener("pointerup",Zt);function kt(h,T,x){return J.set(h,T,x).project(O),[(J.x*.5+.5)*n.size.w,(-J.y*.5+.5)*n.size.h]}function lt(h,T,x,_){const N=_[0]-x[0],o=_[1]-x[1],l=N*N+o*o||1,c=Ae(((h-x[0])*N+(T-x[1])*o)/l,0,1);return Math.hypot(h-x[0]-c*N,T-x[1]-c*o)}function Xt(h=!1){n.pointer.dirty=!1;let T=null,x=null;if(n.pointer.inside){const{x:_,y:N}=n.pointer;if(i==="routes"){let o=h?26:16;for(const l of $){if(!l.drawn||l.opacity<.4)continue;const c=kt(l.pts[l.pts.length-1][0],Re,l.pts[l.pts.length-1][1]),E=Math.hypot(c[0]-_,c[1]-N);E<o&&(o=E,T=l)}if(!T){let l=h?14:7;for(const c of $){if(!c.drawn||c.opacity<.4)continue;let E=null;for(let P=0;P<c.pts.length;P++){const y=kt(c.pts[P][0],Re,c.pts[P][1]);if(E){const u=lt(_,N,E,y);u<l&&(l=u,T=c)}E=y}}}}if(!T){ce.setFromCamera({x:n.pointer.nx,y:n.pointer.ny},O);const o=[];for(const c of U.values())o.push(...c.meshes);const l=ce.intersectObjects(o,!1)[0];l&&(x=l.object.userData.id)}}if(T!==n.hoverRoute||x!==n.hoverDept){n.hoverRoute=T,n.hoverDept=x,f.classList.toggle("svm-hot",!!(T||x));for(const _ of G)_.kind==="dest"&&(_.force=!!T&&_.route===T,_.el.classList.toggle("svm-hl",_.force));for(const _ of G)_.kind==="dept"&&_.el.classList.toggle("svm-strong",_.id===x||_.id===n.selected);Qt()}n.hoverDept&&!n.hoverRoute&&ct()}function Qt(){var h;if(n.hoverRoute){const T=n.hoverRoute.data,x=T.zone;g.innerHTML=`<div class="svm-card">
        <div class="svm-k"><span class="svm-chip z-${x}">Zona ${x}</span>Ruta desde Ciudad Arce</div>
        <div class="svm-t">${T.anchor?"Condado Quetzal":T.name}</div>
        ${T.anchor?'<div class="svm-sub">Quezaltepeque · desarrollo propio del grupo</div>':""}
        <div class="svm-grid">
          <div><span>Distancia</span><b>${T.km.toFixed(1)} km</b></div>
          <div><span>Tiempo</span><b>${T.minutes} min</b></div>
          <div><span>Flete/viaje</span><b class="svm-amber">${ii(x)}</b></div>
        </div></div>`,g.classList.add("svm-on"),ct()}else if(n.hoverDept){const T=Ie[n.hoverDept]||{},x=U.get(n.hoverDept),_=T.zone||"D";g.innerHTML=i==="routes"?`<div class="svm-tip"><div class="svm-k">Departamento</div><div class="svm-t">${(x==null?void 0:x.name)||""}</div>
            <div class="svm-row"><span class="svm-chip z-${_}">Zona ${_}</span><span class="svm-mono">~${Math.round(T.km)} km</span><span>a ${T.capital}</span></div>
            <div class="svm-row">Flete aprox. <span class="svm-amber">${ii(_)}${(h=Vt[_])!=null&&h.flete?" / viaje":""}</span></div></div>`:`<div class="svm-tip"><div class="svm-k">Departamento</div><div class="svm-t">${(x==null?void 0:x.name)||""}</div>
            <div class="svm-row"><span class="svm-chip z-${_}">Zona ${_}</span><span class="svm-mono">~${Math.round(T.km)} km</span></div>
            <div class="svm-hint">${n.selected===n.hoverDept?"Seleccionado":"Clic para seleccionar"}</div></div>`,g.classList.add("svm-on"),ct()}else g.classList.remove("svm-on")}function ct(){const{w:h,h:T}=n.size,x=g.offsetWidth,_=g.offsetHeight;let N,o;if(n.hoverRoute){const l=n.hoverRoute.pts[n.hoverRoute.pts.length-1],c=kt(l[0],Re+.5,l[1]);N=c[0]+18,o=c[1]-_-14,N+x>h-8&&(N=c[0]-x-18),o<8&&(o=c[1]+18)}else N=n.pointer.x+16,o=n.pointer.y+18,N+x>h-8&&(N=n.pointer.x-x-16),o+_>T-8&&(o=n.pointer.y-_-14);N=Ae(N,6,Math.max(6,h-x-6)),o=Ae(o,6,Math.max(6,T-_-6)),g.style.transform=`translate3d(${N.toFixed(1)}px,${o.toFixed(1)}px,0)`}function _t(h,T=!1){if(!n.ready){n.pending.push(()=>_t(h,T));return}if(!(h&&!U.has(h))){n.selected=h||null;for(const x of G)x.kind==="dept"&&x.el.classList.toggle("svm-strong",x.id===n.selected||x.id===n.hoverDept);if(n.hoverDept&&Qt(),T&&h&&typeof a.onSelect=="function"){const x=Ie[h];a.onSelect({id:h,name:U.get(h).name,km_from_quarry_approx:(x==null?void 0:x.km)??null,zone:(x==null?void 0:x.zone)??null,capital:(x==null?void 0:x.capital)??null,flete:Wn(x==null?void 0:x.zone)})}}}function ut(h){if(!n.ready){n.pending.push(()=>ut(h));return}n.focus=h&&Vt[h]?h:null}function Rt(){if(!n.ready){n.pending.push(()=>Rt());return}if(v){n.introT=0,n.introDone=!1;for(const h of $)h.drawn=!1,h.mat.uniforms.uDraw.value=0}}a.selected&&_t(a.selected);function yt(h){return!n.focus||h.data.zone===n.focus}function gn(h,T,x){const _=T*h.total,N=h.cum;let o=0,l=N.length-1;for(;l-o>1;){const P=o+l>>1;N[P]<=_?o=P:l=P}const c=N[l]-N[o]||1,E=(_-N[o])/c;return x[0]=h.pts[o][0]+(h.pts[l][0]-h.pts[o][0])*E,x[1]=h.pts[o][1]+(h.pts[l][1]-h.pts[o][1])*E,x}const it=[0,0],Yt=[0,0];function yn(h){n.time+=v?h:0,R.uTime.value=n.time;const T=n.time;if(n.deptIntroT>=0){n.deptIntroT+=h;for(const y of U.values())y.grow=.02+.98*bo((n.deptIntroT-y.growDelay)/1.1);n.deptIntroT>2.4&&(n.deptIntroT=-1)}if(n.introT>=0){n.introT+=h;let y=!0;for(const L of $){const A=Gt((n.introT-L.startAt)/L.drawDur);L.mat.uniforms.uDraw.value=A,A>=1?L.drawn=!0:y=!1}const u=bo((n.introT-.3)/.9);oe.group&&oe.group.scale.setScalar(Math.max(.001,u)),y&&n.introT>1&&(n.introT=-1,n.introDone=!0)}const x=i==="select";for(const y of U.values()){const u=y.id===n.hoverDept&&!n.hoverRoute,L=y.id===n.selected,A=L?.9:u?x?.6:.42:0;y.lift=r?A:Le(y.lift,A,10,h),y.group.position.y=y.lift,y.group.scale.y=y.grow;const b=y.capMat.userData,z=y.sideMat.userData;b.uHl.value=Le(b.uHl.value,u?1:0,12,h),b.uSel.value=Le(b.uSel.value,L?1:0,10,h),z.uHl.value=b.uHl.value,z.uSel.value=b.uSel.value;const W=x&&n.selected&&!L?1:0;b.uDim.value=Le(b.uDim.value,W,8,h);const Z=L?Kt:b.base;y.capMat.color.lerp(Z,1-Math.exp(-10*h)),W&&y.capMat.color.lerp(xn,(1-Math.exp(-6*h))*.6),y.edgeMat.opacity=Le(y.edgeMat.opacity,L?1:u?.95:W?.16:x?.3:.38,10,h),y.edgeMat.color.lerp(L||u?wn:Yn,1-Math.exp(-10*h))}let _=0,N=0;for(const y of $){const u=yt(y);u&&(_+=y.data.km,N++);const L=y===n.hoverRoute,A=u?n.hoverRoute&&!L?.3:1:.07;y.opacity=Le(y.opacity,A,8,h),y.hl=Le(y.hl,L?1:n.focus&&u?.35:0,10,h),y.mat.uniforms.uOpacity.value=y.opacity,y.mat.uniforms.uHl.value=y.hl;const z=(.001+(y.drawn?1:0)*(.55+.45*y.opacity))*(1+y.hl*.35);y.pin.scale.setScalar(z)}let o=0;if(j){const y=p?1.9:1.25;V.forEach((u,L)=>{const A=u.r,b=A.drawn&&yt(A)&&(!n.hoverRoute||n.hoverRoute===A)?1:A.drawn&&yt(A)?.35:0;u.vis=Le(u.vis,b,5,h);const z=((T+u.offset)%u.period+u.period)%u.period;let W,Z=!0,K=!0;z<u.oneWay?W=Gt(z/u.oneWay):z<u.oneWay+u.pause?(W=1,K=!1):z<2*u.oneWay+u.pause?(W=1-Gt((z-u.oneWay-u.pause)/u.oneWay),Z=!1):(W=0,K=!1,Z=!0),gn(A,W,it);const H=.7/A.total;gn(A,Ae(W+(Z?H:-H),0,1),Yt);let F=Yt[0]-it[0],ee=Yt[1]-it[1];if(Math.hypot(F,ee)>1e-4){let Ee=Math.atan2(-ee,F)-u.yaw;Ee=Math.atan2(Math.sin(Ee),Math.cos(Ee)),u.yaw+=Ee*(1-Math.exp(-14*h))}const Y=u.vis;A.drawn&&yt(A)&&K&&o++;const ue=y*Math.max(1e-4,Math.min(1,Y*1.4))*(.85+.15*Math.min(1,Y));me.setFromAxisAngle(ae,u.yaw),ze.setScalar(ue),J.set(it[0],Re+.06,it[1]),Pe.compose(J,me,ze),j.setMatrixAt(L,Pe),ze.setScalar(Z&&W<.999&&K||Z&&!K&&W===0?ue:1e-4),Pe.compose(J,me,ze),q.setMatrixAt(L,Pe),ze.set(3*y*Y,1,3*y*Y),J.y=Re+.07,Pe.compose(J,me,ze),le.setMatrixAt(L,Pe)}),j.instanceMatrix.needsUpdate=!0,q.instanceMatrix.needsUpdate=!0,le.instanceMatrix.needsUpdate=!0}const l=n.pointer.inside&&!n.pointer.touch&&v?n.pointer.nx:0,c=n.pointer.inside&&!n.pointer.touch&&v?n.pointer.ny:0;n.parallax.x=Le(n.parallax.x,l,2.2,h),n.parallax.y=Le(n.parallax.y,c,2.2,h);const E=v&&i==="routes"?Math.sin(T*.11)*.025:0,P=i==="routes"?1:.6;if(nt(Me.polar-n.parallax.y*.05*P,Me.az+n.parallax.x*.085*P+E,vt),n.statsT+=h,a.onStats&&n.statsT>.25){n.statsT=0;const y={routes:N,km:Math.round(_),trucksActive:o},u=`${y.routes}|${y.km}|${y.trucksActive}`;if(u!==n.statsKey){n.statsKey=u;try{a.onStats(y)}catch(L){console.warn(L)}}}}const Kt=new pe(se.brand),xn=new pe("#142233"),Yn=new pe(se.cyan),wn=new pe("#dff1ff");function Jt(h){yn(h),O.updateMatrixWorld(),n.pointer.dirty?Xt():n.hoverRoute&&ct(),s.render(m,O),Qn()}function en(h){if(n.raf=0,n.destroyed||!n.visible||!n.tabVisible)return;const T=Math.min(.05,n.last?(h-n.last)/1e3:.016);n.last=h,Jt(T),n.raf=requestAnimationFrame(en)}function Qe(){!n.raf&&n.ready&&n.visible&&n.tabVisible&&!n.destroyed&&(n.last=0,n.raf=requestAnimationFrame(en))}function xt(){n.raf&&cancelAnimationFrame(n.raf),n.raf=0}function Kn(){if(!(n.introDone||n.introT>=0)){if(!v||a.intro===!1){for(const h of U.values())h.grow=1;for(const h of $)h.drawn=!0,h.mat.uniforms.uDraw.value=1;n.introDone=!0;return}n.deptIntroT=0;for(const h of U.values())h.grow=.02;i==="routes"?Rt():n.introDone=!0}}const wt=new IntersectionObserver(h=>{for(const T of h)n.visible=T.isIntersecting,n.visible?(n.ready&&!n._introStarted&&(n._introStarted=!0,Kn()),Qe()):xt()},{threshold:.12}),tn=()=>{n.tabVisible=!document.hidden,n.tabVisible?Qe():xt()};document.addEventListener("visibilitychange",tn);const nn=new ResizeObserver(()=>ot()),Ot=Promise.all([fetch(a.geoUrl).then(h=>{if(!h.ok)throw new Error("GeoJSON "+h.status);return h.json()}),fetch(a.routesUrl).then(h=>{if(!h.ok)throw new Error("rutas "+h.status);return h.json()})]).then(([h,T])=>{if(n.destroyed)return bt;if(jn(h,T),v&&a.intro!==!1){for(const _ of U.values())_.grow=.02;oe.group&&oe.group.scale.setScalar(i==="routes"?.001:1)}else{n.introDone=!0;for(const _ of $)_.drawn=!0,_.mat.uniforms.uDraw.value=1}return n.ready=!0,ot(),nn.observe(t),wt.observe(t),n.pending.splice(0).forEach(_=>_()),typeof a.onReady=="function"&&a.onReady(bt),bt}).catch(h=>{throw console.warn("[sv-map]",h),h});Ot.catch(()=>{});function Jn(){var h,T;if(!n.destroyed){n.destroyed=!0,xt(),wt.disconnect(),nn.disconnect(),document.removeEventListener("visibilitychange",tn),qe.removeEventListener("pointermove",gt),qe.removeEventListener("pointerleave",vn),qe.removeEventListener("pointerdown",Fe),qe.removeEventListener("pointerup",Zt);for(const x of Q)(h=x.dispose)==null||h.call(x);j&&j.dispose(),q&&q.dispose(),le&&le.dispose(),C.dispose(),M.dispose(),s.dispose(),(T=s.forceContextLoss)==null||T.call(s),f.remove()}}const bt={ready:Ot,destroy:Jn,resize:()=>ot(),focusZone:ut,playIntro:Rt,select:(h,T=!1)=>_t(h,T),get selected(){return n.selected},get mode(){return i},get state(){return{ready:n.ready,visible:n.visible,tabVisible:n.tabVisible,running:!!n.raf,introDone:n.introDone,focus:n.focus}}};return bt}const Je={zone:{A:"#4fc79a",B:"#5fb0e8",C:"#11679f",D:"#4a5058"},idle:"#c9ccd0",brand:"#2463d0",pulse:"#a9d4ff",ink:"#0b1118"},Qa=3.4,Ya=.06,si=.05,li={A:0,B:1,C:2,D:3},Ka={chassis:"#3a4048",cab:"#ffffff",glass:"#9cc3e6",roof:"#f3f5f7",bedFloor:"#1b4aa0",bedSide:"#2463d0",bedBack:"#1d55bb",bedFront:"#2d6fe2",wheel:"#1a1d21",load:"#9ea3a8"},Ja=`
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
}`,ci=`
uniform float uOpacity; uniform vec3 uCol; varying vec2 vUv;
void main(){ float d = length((vUv - 0.5) * 2.0); float a = 1.0 - smoothstep(0.1, 1.0, d); gl_FragColor = vec4(uCol, a * a * uOpacity);
  #include <colorspace_fragment>
}`,ui="svm-styles-light-v1";function tr(){if(document.getElementById(ui))return;const t=document.createElement("style");t.id=ui;const e=Je.zone;t.textContent=`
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
`,document.head.appendChild(t)}function co(t,{fill:e,dot:a,ring:i,logo:r}){const p=t.width,v=t.height,f=t.getContext("2d");f.clearRect(0,0,p,v);const w=p/2,g=p*.32,s=g+p*.12,d=v*.93,m=()=>{f.beginPath(),f.moveTo(w,d),f.bezierCurveTo(w-g*.3,d-(d-s)*.42,w-g,s+g*.62,w-g,s),f.arc(w,s,g,Math.PI,0),f.bezierCurveTo(w+g,s+g*.62,w+g*.3,d-(d-s)*.42,w,d),f.closePath()};if(f.save(),f.shadowColor="rgba(16,27,39,0.34)",f.shadowBlur=p*.09,f.shadowOffsetY=p*.035,m(),f.fillStyle=e,f.fill(),f.restore(),m(),f.lineWidth=Math.max(1.5,p*.014),f.strokeStyle="rgba(16,27,39,0.10)",f.stroke(),i&&(f.beginPath(),f.arc(w,s,g*.72,0,Math.PI*2),f.fillStyle=i,f.fill()),r){const M=g*1.02,C=r.naturalWidth/r.naturalHeight||1;f.drawImage(r,w-M*C/2,s-M/2,M*C,M)}else a&&(f.beginPath(),f.arc(w,s,g*(i?.5:.4),0,Math.PI*2),f.fillStyle=a,f.fill());return 1-d/v}function nr(t,e,a){const p=(e.maxX-e.minX)*1.28,v=(e.maxZ-e.minZ)*(1+.14*2)+8,f=Math.max(64,Math.round(512*v/p)),w=e.minX-(e.maxX-e.minX)*.14,g=e.minZ-(e.maxZ-e.minZ)*.14-4,s=document.createElement("canvas");s.width=512,s.height=f;const d=s.getContext("2d");d.fillStyle="#000";for(const B of t)d.beginPath(),B.forEach((k,R)=>{const n=(k[0]-w)/p*512,U=(k[1]-g)/v*f;R?d.lineTo(n,U):d.moveTo(n,U)}),d.closePath(),d.fill();const m=document.createElement("canvas");m.width=512,m.height=f;const M=m.getContext("2d"),C=a*512,O=[.25,.55,.85,1.15],S=14;M.globalAlpha=.07;for(const B of O)for(let k=0;k<S;k++){const R=k/S*Math.PI*2+B;M.drawImage(s,Math.cos(R)*C*B,Math.sin(R)*C*B)}const I=new po(m);return I.colorSpace=cn,{tex:I,cx:w+p/2,cz:g+v/2,w:p,h:v}}function or(t,e){var _,N;const a=((_=window.matchMedia)==null?void 0:_.call(window,"(prefers-reduced-motion: reduce)").matches)??!1,i=((N=window.matchMedia)==null?void 0:N.call(window,"(max-width: 760px), (pointer: coarse)").matches)??!1,r=!a,p=Je,v=Qa,f=Ya,w=v+f;if(Oi(),tr(),!Hi())return Ni(t,e,"routes");getComputedStyle(t).position==="static"&&(t.style.position="relative");const g=document.createElement("div");g.className="svm-root svm-light svm-mode-routes";const s=document.createElement("div");s.className="svm-layer";const d=document.createElement("div");d.className="svm-pop",s.appendChild(d);const m=new mi({antialias:!0,alpha:!0,powerPreference:"high-performance"});m.setClearColor(16777215,0),m.outputColorSpace=cn,m.toneMapping=Ki;const M=1.5;m.setPixelRatio(Math.min(window.devicePixelRatio||1,M)),g.appendChild(m.domElement),g.appendChild(s),t.appendChild(g),m.domElement.setAttribute("role","img"),m.domElement.setAttribute("aria-label","Mapa 3D de El Salvador con las rutas de entrega desde las plantas de Grupo JOB");const C=new Eo,O=new hi(m),S=O.fromScene(new zi,.04).texture;C.environment=S;const I=new vi(22,1,1,3e3);C.add(new gi(16777215,14278373,.92));const B=new kn(16777215,1.14);B.position.set(-30,90,40),C.add(B);const k=new ht;C.add(k);const R={uTime:{value:0},uMotion:{value:r?1:0}},n={ready:!1,destroyed:!1,visible:!1,tabVisible:!document.hidden,raf:0,last:0,time:0,introDone:!1,introT:-1,deptIntroT:-1,introStarted:!1,focus:null,hoverDept:null,hoverRoute:null,pinned:null,featured:null,featIdx:-1,featT:0,selected:null,pointer:{x:0,y:0,nx:0,ny:0,inside:!1,dirty:!1,touch:!1},parallax:{x:0,y:0},size:{w:1,h:1},statsKey:"",statsT:0,pending:[],popKey:""},U=new Map,$=[],G=[],V=[],j=[],q={},le=[];let oe={},Q=null,D={},X=null,te=null,ce=null,J=null,Pe=null,me=[0,0];const ze=new wi,ae=new re,xe=new Mo,$e=new bi,st=new re,qn=new re(0,1,0),Dt=(o,l)=>{const c=Pe([o,l]);return[c[0]-me[0],c[1]-me[1]]},jn=i?4.4:2.7,At=i?7.6:5.4;function Vn(o){const l=new Ve({color:o,roughness:.42,metalness:0,envMapIntensity:.4}),c={value:0};return l.userData={uHl:c},l.onBeforeCompile=E=>{E.uniforms.uHl=c,E.fragmentShader=E.fragmentShader.replace("#include <common>",`#include <common>
uniform float uHl;`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
totalEmissiveRadiance += vec3(1.0) * uHl * 0.07;`)},l.customProgramCacheKey=()=>"svm-lcap",l}function mn(o){const l=new pe(o),c={};l.getHSL(c),l.setHSL(c.h,Math.min(1,c.s*1.05),c.l*.68);const E=new Wt({color:l});return E.onBeforeCompile=P=>{P.vertexShader=P.vertexShader.replace("#include <common>",`#include <common>
varying float vLy;`).replace("#include <project_vertex>",`#include <project_vertex>
vLy = position.y;`),P.fragmentShader=P.fragmentShader.replace("#include <common>",`#include <common>
varying float vLy;`).replace("#include <color_fragment>",`#include <color_fragment>
diffuseColor.rgb *= mix(0.74, 1.04, smoothstep(${(-f).toFixed(3)}, ${w.toFixed(3)}, vLy));`)},E.customProgramCacheKey=()=>"svm-lside",E}function Zn(o,l){var Z,K;const c=[];for(const H of o.features)for(const F of H.geometry.type==="Polygon"?[H.geometry.coordinates]:H.geometry.coordinates)c.push(...F[0]);Pe=Ao().fitWidth(Ri,{type:"MultiPoint",coordinates:c});let E=1e9,P=-1e9,y=1e9,u=-1e9;for(const H of c){const F=Pe(H);E=Math.min(E,F[0]),P=Math.max(P,F[0]),y=Math.min(y,F[1]),u=Math.max(u,F[1])}me=[(E+P)/2,(y+u)/2],J={minX:E-me[0],maxX:P-me[0],minZ:y-me[1],maxZ:u-me[1]};const L=(Z=l.plants)!=null&&Z.length?l.plants:[{id:"cantera",name:"Cantera JOB",sub:"Ciudad Arce",lon:l.origin.lon,lat:l.origin.lat}];oe=Object.fromEntries(L.map(H=>[H.id,H])),Q=l.coverage||null,D=l.soon||{};const A=Dt(L[0].lon,L[0].lat),b=new Map;for(const H of l.routes){const F=b.get(H.department);!F||li[H.zone]<li[F.zone]?b.set(H.department,{zone:H.zone,count:((F==null?void 0:F.count)||0)+1}):F.count++}b.has("la-libertad")?b.get("la-libertad").zone="A":b.set("la-libertad",{zone:"A",count:0});const z=[];for(const H of o.features){const F=H.properties.id,ee=H.properties.name||((K=Ie[F])==null?void 0:K.name)||F,Y=b.get(F)||null,ue=Q&&oe[Q[F]]||null,de=Q?(ue==null?void 0:ue.color)||p.idle:Y?p.zone[Y.zone]:p.idle,Ee=Vn(de),be=mn(de),_e=new Nn({color:16777215,linewidth:i?1:1.35,transparent:!0,opacity:.92,depthWrite:!1}),ke=new ht,ft=[];let Oe=0,dt=[0,0];for(const bn of H.geometry.type==="Polygon"?[H.geometry.coordinates]:H.geometry.coordinates){const Mt=Ii(bn[0].map(je=>Dt(je[0],je[1])));if(Mt.length<3)continue;z.push(Mt);const It=Math.abs(Lo(Mt)),mt=It<3,Et=Fn(Mt.map(je=>[je[0],-je[1]]),mt?si*.4:si),Be=new yi(Et.map(je=>new Ht(je[0],je[1]))),eo=new xi(Be,mt?{depth:v,bevelEnabled:!1,curveSegments:1}:{depth:v,bevelEnabled:!0,bevelThickness:f,bevelSize:f,bevelOffset:-f,bevelSegments:1,curveSegments:1});eo.rotateX(-Math.PI/2),j.push(eo);const to=new ie(eo,[Ee,be]);to.userData.id=F,ke.add(to),ft.push(to);const Po=mt?Et:Fn(Et,f),Gi=(mt?v:w)+.03,ko=[];for(const je of Po.concat([Po[0]]))ko.push(je[0],Gi,-je[1]);const no=new zo;no.setPositions(ko),j.push(no);const _o=new Ei(no,_e);_o.renderOrder=1,ke.add(_o),It>Oe&&(Oe=It,dt=Ui(Mt))}const pt={"la-libertad":[.6,3.2],"san-salvador":[.6,.6],"la-union":[-1.2,-.6],usulutan:[.5,-1.4],"la-paz":[.2,1.2],"santa-ana":[.6,-1.4],sonsonate:[-.6,.4]};pt[F]&&(dt[0]+=pt[F][0],dt[1]+=pt[F][1]),k.add(ke),j.push(Ee,be,_e);const St=Q?!!(ue!=null&&ue.dark):Y?Y.zone==="C"||Y.zone==="D":!1;U.set(F,{id:F,name:ee,group:ke,capMat:Ee,sideMat:be,edgeMat:_e,meshes:ft,lift:0,grow:1,labelPt:dt,served:Y,plant:ue,soon:oe[D[F]]||null}),e.labels!==!1&&!i&&Ge({kind:"dept",id:F,cls:"svm-dept"+(St?" svm-ondark":""),html:ee,pos:new re(dt[0],w+.1,dt[1]),prio:20})}[...U.values()].sort((H,F)=>Math.hypot(H.labelPt[0]-A[0],H.labelPt[1]-A[1])-Math.hypot(F.labelPt[0]-A[0],F.labelPt[1]-A[1])).forEach((H,F)=>{H.growDelay=F*.05});for(const[H,F,ee]of[[.03,.26,2.6],[.008,.42,.6]]){const Y=nr(z,J,H),ue=new Wt({map:Y.tex,color:"#1a2633",transparent:!0,opacity:F,depthWrite:!1}),de=new ie(new rt(Y.w,Y.h),ue);de.rotation.x=-Math.PI/2,de.position.set(Y.cx,-f-.03,Y.cz+ee),de.renderOrder=-2,k.add(de),j.push(de.geometry,ue,Y.tex)}L.forEach((H,F)=>Qn(H,F===0)),Me(l),r&&vt()}function Xn(o,l,c,E,P=0){const y=new ie(new rt(o,o),new He({vertexShader:Ft,fragmentShader:er,transparent:!0,depthWrite:!1,depthTest:!1,uniforms:{uTime:R.uTime,uSpeed:{value:E},uPhase:{value:P},uCol:{value:new pe(l)},uOpacity:{value:c}}}));return y.rotation.x=-Math.PI/2,j.push(y.geometry,y.material),y}const Lt=new rt(1,1);Lt.rotateX(-Math.PI/2),j.push(Lt);const Pt=new He({vertexShader:Ft,fragmentShader:ci,transparent:!0,depthWrite:!1,depthTest:!1,uniforms:{uOpacity:{value:.32},uCol:{value:new pe("#0e1a26")}}});j.push(Pt);function Qn(o,l){const c=Dt(o.lon,o.lat),E=l?p.brand:o.pin||p.brand,P=l?1:.86,y=new ht;y.position.set(c[0],w,c[1]);const u=r&&!o.soon,L=Xn((i?14:10)*P,E,u?.55:.3,u?.35:0,l?0:.37);L.position.y=.06,L.renderOrder=3,y.add(L);const A=new ia((i?1.6:1.05)*P,40);A.rotateX(-Math.PI/2);const b=new ie(A,new Wt({color:E,depthTest:!1,transparent:!0})),z=new aa((i?1.6:1.05)*P,(i?2.1:1.38)*P,40);z.rotateX(-Math.PI/2);const W=new ie(z,new Wt({color:16777215,depthTest:!1,transparent:!0}));b.position.y=W.position.y=.08,b.renderOrder=W.renderOrder=5,y.add(W,b);const Z=document.createElement("canvas");Z.width=192,Z.height=240;const K=co(Z,{fill:E,ring:"#ffffff",dot:E}),H=new po(Z);H.colorSpace=cn,H.anisotropy=4;const F=new Ro({map:H,transparent:!0,depthWrite:!1}),ee=new Oo(F);ee.center.set(.5,K);const Y=new Ht(At*P*Z.width/Z.height,At*P);if(ee.scale.set(Y.x,Y.y,1),ee.position.y=.1,ee.renderOrder=9,y.add(ee),l){const de=new Image;de.onload=()=>{n.destroyed||(co(Z,{fill:E,ring:"#ffffff",logo:de}),H.needsUpdate=!0,n.ready&&wt(0))},de.src=new URL("assets/brand/logo-color-iso.png",document.baseURI).href}j.push(A,z,b.material,W.material,H,F),k.add(y),le.push(y),l&&Object.assign(q,{group:y,pin:ee,pinBase:Y,pos:c});const ue=l?"":` style="background:${E};box-shadow:0 0 0 3px ${E}2e"`;Ge({kind:"quarry",cls:"",html:`<div class="svm-lq"><i${ue}></i><b>${o.name}</b><span>· ${o.sub||""}</span></div>`,pos:new re(c[0],w+At*P*1.02,c[1]),prio:l?1e3:900,anchor:"top"})}function Me(o){const l=document.createElement("canvas");l.width=128,l.height=160;const c=co(l,{fill:"#ffffff",dot:p.brand}),E=new po(l);E.colorSpace=cn,E.anisotropy=4,j.push(E);const P=i?1.3:.76;[...o.routes].sort((u,L)=>u.km-L.km).forEach((u,L)=>{const A=u.coordinates.map(Oe=>Dt(Oe[0],Oe[1])),{geometry:b,cum:z,total:W}=$i(A,P),Z={uTime:R.uTime,uMotion:R.uMotion,uDraw:{value:r?0:1},uOpacity:{value:1},uHl:{value:0},uLen:{value:W},uPhase:{value:L*.173%1},uCol:{value:new pe(p.brand)},uPulse:{value:new pe(p.pulse)}},K=Oe=>new He({vertexShader:Wi,fragmentShader:Ja,transparent:!0,depthWrite:!1,depthTest:!1,side:fo,uniforms:{...Z,uCasing:{value:Oe}}}),H=new ie(b,K(1)),F=new ie(b,K(0));H.position.y=F.position.y=w+.05,H.renderOrder=3,F.renderOrder=4,k.add(H,F),j.push(b,H.material,F.material);const ee=A[A.length-1],Y=new ht;Y.position.set(ee[0],w,ee[1]);const ue=new Ro({map:E,transparent:!0,depthWrite:!1}),de=new Oo(ue);de.center.set(.5,c),de.renderOrder=9;const Ee=jn*(u.anchor?1.25:1),be=new Ht(Ee*l.width/l.height,Ee);de.scale.set(1e-4,1e-4,1),de.position.y=.06;const _e=new ie(Lt,Pt);_e.scale.set(be.x*.9,1,be.x*.5),_e.position.y=.07,_e.renderOrder=5,Y.add(_e,de),k.add(Y),j.push(ue),le.some(Oe=>Math.hypot(ee[0]-Oe.position.x,ee[1]-Oe.position.z)<(i?3.2:2.4))&&(Y.visible=!1);const ft={data:u,casing:H,core:F,U:Z,pts:A,cum:z,total:W,pg:Y,pin:de,pinMat:ue,blob:_e,pinBase:be,pinH:Ee,startAt:.75+L*.1,drawDur:.45+.85*Math.sqrt(W/70),drawn:!r,popT:r?-1:-10,opacity:1,hl:0};$.push(ft),ft.label=Ge({kind:"dest",route:ft,cls:u.anchor?"":"svm-ldest",html:u.anchor?'<div class="svm-lanchor"><em>Cliente ancla</em>Condado Quetzal</div>':u.name,pos:new re(ee[0],w+Ee*.66,ee[1]),prio:u.anchor?500:10,anchor:"right"})})}function vt(){const o=e.trucks??(i?14:36),l=$.slice(),c=$.find(z=>z.data.anchor);c&&l.push(c,c);const E=[...$].sort((z,W)=>W.total-z.total).slice(0,10);let P=0;for(;l.length<o;)l.push(E[P++%E.length]);l.length=Math.min(l.length,o);const y=Bi(Ka);j.push(y.body,y.load);const u=new Ve({vertexColors:!0,roughness:.5,metalness:.05,envMapIntensity:.6}),L=new Ve({vertexColors:!0,roughness:.95,metalness:0}),A=l.length+1;X=new Nt(y.body,u,A),te=new Nt(y.load,L,A),ce=new Nt(Lt,new He({vertexShader:Fi,fragmentShader:ci,transparent:!0,depthWrite:!1,depthTest:!1,uniforms:{uOpacity:{value:.34},uCol:{value:new pe("#0e1a26")}}}),A);for(const z of[X,te,ce])z.frustumCulled=!1;ce.renderOrder=5,X.renderOrder=6,te.renderOrder=6,j.push(u,L,ce.material),k.add(ce,X,te);const b=new Map;l.forEach((z,W)=>{const Z=b.get(z)||0;b.set(z,Z+1);const K=Ae(z.total/4.4,3.4,16),H=1.2,F=2*K+2*H;V.push({r:z,oneWay:K,pause:H,period:F,offset:(Z*.41+W*.618%1)*F,vis:0,yaw:0})}),V.push({r:null,special:!0,t0:0,oneWay:1,pause:1.2,period:1,offset:0,vis:0,yaw:0})}function Ge(o){const l=document.createElement("div");l.className="svm-lbl "+(o.cls||""),l.innerHTML=o.html,s.insertBefore(l,d);const c={...o,el:l,w:0,h:0,x:-1e4,y:-1e4,on:!1};return G.push(c),c}const nt=()=>n.hoverRoute||n.pinned;function hn(){var y;const{w:o,h:l}=n.size,c=[],E=nt(),P=u=>u.prio+(u.route&&u.route===E?3e3:0)+(u.route&&u.route===n.featured?400:0)+(n.focus&&u.route&&u.route.data.zone===n.focus?100:0);for(const u of G.slice().sort((L,A)=>P(A)-P(L))){u.w||(u.w=u.el.offsetWidth,u.h=u.el.offsetHeight);let L=n.introDone||!r||u.kind!=="dest";if(u.kind==="dept"&&U.get(u.id).grow<.7&&(L=!1),u.kind==="quarry"&&q.group&&q.group.scale.x<.5&&(L=!1),u.kind==="dest"){const W=u.route;(!W.drawn||W.opacity<.5)&&(L=!1),W===E||W===n.featured||n.focus&&W.data.zone===n.focus||W.data.anchor||(L=!1)}if(ae.copy(u.pos),u.kind==="dept"){const W=U.get(u.id);ae.y=w*W.grow+W.lift+.1}u.kind==="dest"&&(U.get(u.route.data.department),ae.y=u.pos.y),ae.project(I);let A=(ae.x*.5+.5)*o,b=(-ae.y*.5+.5)*l;u.anchor==="left"?(A-=u.w+16,b-=u.h/2):u.anchor==="top"?(A-=u.w/2,b-=u.h+6):u.anchor==="right"&&(A+=12,b-=u.h/2),u.kind==="quarry"||(y=u.route)!=null&&y.data.anchor?(A=Ae(A,4,o-u.w-4),b=Ae(b,4,l-u.h-4)):(A-=u.w/2,b-=u.h/2);const z=[A-3,b-3,A+u.w+3,b+u.h+3];if(L&&ae.z<1){for(const W of c)if(z[0]<W[2]&&z[2]>W[0]&&z[1]<W[3]&&z[3]>W[1]){L=!1;break}(z[0]<0||z[2]>o||z[1]<0||z[3]>l)&&(L=u.kind==="quarry")}else L=!1;L&&c.push(z),(Math.abs(A-u.x)>.25||Math.abs(b-u.y)>.25)&&(u.x=A,u.y=b,u.el.style.transform=`translate3d(${A.toFixed(1)}px,${b.toFixed(1)}px,0)`),L!==u.on&&(u.on=L,u.el.classList.toggle("svm-on",L))}}const ve={polar:0,az:0,margin:.02};let ot=160;const Ze=new re;function gt(o,l,c){I.position.set(Ze.x+c*Math.sin(o)*Math.sin(l),Ze.y+c*Math.cos(o),Ze.z+c*Math.sin(o)*Math.cos(l)),I.lookAt(Ze)}function vn(){if(!J)return;const o=I.aspect,l=et.degToRad;o>=1.6?(ve.polar=l(53),ve.az=l(-9)):o>=1.1?(ve.polar=l(47),ve.az=l(-13)):(ve.polar=l(42),ve.az=l(-20)),ve.margin=o>=1.6?.015:.025,Ze.set((J.minX+J.maxX)/2,0,(J.minZ+J.maxZ)/2);const c=[];for(const L of U.values())for(const A of L.meshes){const b=A.geometry.attributes.position.array;for(let z=0;z<b.length;z+=3*29)c.push(new re(b[z],b[z+1]>.5?w:-f,b[z+2]))}q.pos&&c.push(new re(q.pos[0],w+At,q.pos[1]));const E=1-ve.margin*2,P=new re,y=new re,u=()=>{let L=9,A=-9,b=9,z=-9;for(const W of c)ae.copy(W).project(I),L=Math.min(L,ae.x),A=Math.max(A,ae.x),b=Math.min(b,ae.y),z=Math.max(z,ae.y);return[L,A,b,z]};for(let L=0;L<3;L++){let A=10,b=2e3;for(let F=0;F<36;F++){const ee=(A+b)/2;gt(ve.polar,ve.az,ee),I.updateMatrixWorld();const Y=u();(Y[1]-Y[0])/2<=E&&(Y[3]-Y[2])/2<=E?b=ee:A=ee}ot=b,gt(ve.polar,ve.az,ot),I.updateMatrixWorld();const z=u(),W=(z[0]+z[1])/2,Z=(z[2]+z[3])/2,K=Math.tan(et.degToRad(I.fov/2))*ot,H=K*I.aspect;P.setFromMatrixColumn(I.matrixWorld,0),P.y=0,P.normalize(),y.set(-Math.sin(ve.az),0,-Math.cos(ve.az)),Ze.addScaledVector(P,W*H),Ze.addScaledVector(y,Z*K/Math.cos(ve.polar))}gt(ve.polar,ve.az,ot)}function Xe(){const o=Math.max(1,t.clientWidth),l=Math.max(1,t.clientHeight);n.size={w:o,h:l},m.setPixelRatio(Math.min(window.devicePixelRatio||1,M)),m.setSize(o,l,!1),I.aspect=o/l,I.updateProjectionMatrix();for(const c of U.values())c.edgeMat.resolution.set(o,l);vn();for(const c of G)c.w=0;n.ready&&wt(0)}const Fe=m.domElement;function Zt(o){const l=Fe.getBoundingClientRect();n.pointer.x=o.clientX-l.left,n.pointer.y=o.clientY-l.top,n.pointer.nx=n.pointer.x/l.width*2-1,n.pointer.ny=-(n.pointer.y/l.height)*2+1,n.pointer.inside=!0,n.pointer.dirty=!0}const qe=o=>{n.pointer.touch=o.pointerType==="touch",n.pointer.touch||Zt(o)},kt=()=>{n.pointer.inside=!1,n.pointer.dirty=!0};let lt=null;const Xt=o=>{lt={x:o.clientX,y:o.clientY,t:performance.now()}},Qt=o=>{if(!lt)return;const l=Math.hypot(o.clientX-lt.x,o.clientY-lt.y),c=performance.now()-lt.t;lt=null,!(l>10||c>600)&&(Zt(o),n.pointer.touch=o.pointerType==="touch",Rt(!0))};Fe.addEventListener("pointermove",qe),Fe.addEventListener("pointerleave",kt),Fe.addEventListener("pointerdown",Xt),Fe.addEventListener("pointerup",Qt);function ct(o,l,c){return ae.set(o,l,c).project(I),[(ae.x*.5+.5)*n.size.w,(-ae.y*.5+.5)*n.size.h]}function _t(o,l,c,E){const P=E[0]-c[0],y=E[1]-c[1],u=P*P+y*y||1,L=Ae(((o-c[0])*P+(l-c[1])*y)/u,0,1);return Math.hypot(o-c[0]-L*P,l-c[1]-L*y)}const ut=o=>!n.focus||o.data.zone===n.focus;function Rt(o=!1){n.pointer.dirty=!1;let l=null,c=null;if(n.pointer.inside){const{x:E,y:P}=n.pointer;let y=o?26:16;for(const u of $){if(!u.drawn||!ut(u))continue;const L=u.pts[u.pts.length-1];for(const A of[u.pinH*.62,.3]){const b=ct(L[0],w+A,L[1]),z=Math.hypot(b[0]-E,b[1]-P);z<y&&(y=z,l=u)}}if(!l){let u=o?14:7;for(const L of $){if(!L.drawn||!ut(L))continue;let A=null;for(const b of L.pts){const z=ct(b[0],w,b[1]);if(A){const W=_t(E,P,A,z);W<u&&(u=W,l=L)}A=z}}}if(!l){ze.setFromCamera({x:n.pointer.nx,y:n.pointer.ny},I);const u=[];for(const A of U.values())u.push(...A.meshes);const L=ze.intersectObjects(u,!1)[0];L&&(c=L.object.userData.id)}}if(l!==n.hoverRoute||c!==n.hoverDept){n.hoverRoute=l,n.hoverDept=c,g.classList.toggle("svm-hot",!!(l||c));for(const E of G)E.kind==="dept"&&E.el.classList.toggle("svm-strong",E.id===c);it()}}const yt=o=>`<span class="svm-lchip" style="background:${(o==null?void 0:o.pin)||p.brand}">${(o==null?void 0:o.name)||"Cantera JOB"}</span>`;function gn(o,l){var E;const c=oe[o.plant||o.zone]||oe.cantera;return`<div class="svm-lcard">
      <div class="svm-k">${yt(c)}${l?"Tu obra":"Ruta de despacho"}</div>
      <div class="svm-t">${o.anchor?"Condado Quetzal":o.name}</div>
      ${o.anchor?'<div class="svm-sub">Quezaltepeque · desarrollo propio del grupo</div>':`<div class="svm-sub" style="color:rgba(16,27,39,.5)">${((E=Ie[o.department])==null?void 0:E.name)||""}</div>`}
      <div class="svm-grid" style="grid-template-columns:repeat(2,auto)">
        <div><span>Distancia</span><b>${Math.round(o.km)} km</b></div>
        <div><span>Tiempo</span><b>${o.minutes} min</b></div>
      </div></div>`}function it(){const o=nt();let l="",c="";if(n.hoverRoute||n.pinned&&!n.hoverDept)l="r:"+o.data.id+(o===n.pinned&&!n.hoverRoute?":p":""),c=gn(o.data,o===n.pinned&&!n.hoverRoute);else if(n.hoverDept){const E=U.get(n.hoverDept),P=E==null?void 0:E.plant,y=$.filter(u=>u.data.department===n.hoverDept).length;l="d:"+n.hoverDept,c=`<div class="svm-lcard svm-ltip"><div class="svm-k">Departamento</div><div class="svm-t">${(E==null?void 0:E.name)||""}</div>
        <div class="svm-row">${P?`${yt(P)}<span>entrega con flete</span>`:E!=null&&E.soon?`<span class="svm-lchip z-none">Bloqueado por ahora</span><span>próximamente · ${E.soon.name}</span>`:'<span class="svm-lchip z-none">Sin flete por ahora</span><span>retiro en planta</span>'}</div>
        ${y?`<div class="svm-row">${y} ruta${y>1?"s":""} en el mapa</div>`:""}</div>`}l!==n.popKey&&(n.popKey=l,c&&(d.innerHTML=c)),d.classList.toggle("svm-on",!!c),c&&Yt()}function Yt(){const{w:o,h:l}=n.size,c=d.offsetWidth,E=d.offsetHeight;let P,y;const u=nt();if(u&&(n.hoverRoute||!n.hoverDept)){const L=u.pts[u.pts.length-1],A=ct(L[0],w+u.pinH*1.05,L[1]);P=A[0]+16,y=A[1]-E-6,P+c>o-8&&(P=A[0]-c-16),y<8&&(y=A[1]+u.pinH*6)}else P=n.pointer.x+16,y=n.pointer.y+18,P+c>o-8&&(P=n.pointer.x-c-16),y+E>l-8&&(y=n.pointer.y-E-14);P=Ae(P,6,Math.max(6,o-c-6)),y=Ae(y,6,Math.max(6,l-E-6)),d.style.transform=`translate3d(${P.toFixed(1)}px,${y.toFixed(1)}px,0)`}function yn(o){if(!n.ready){n.pending.push(()=>yn(o));return}n.focus=o&&$.some(l=>l.data.zone===o)?o:null,n.featured=null}function Kt(){if(!n.ready){n.pending.push(()=>Kt());return}if(r){n.introT=0,n.introDone=!1;for(const o of $)o.drawn=!1,o.U.uDraw.value=0,o.popT=-1}}function xn(o){if(!n.ready){n.pending.push(()=>xn(o));return}const l=o?$.find(c=>c.data.id===o):null;if(n.pinned=l||null,l){l.drawn||(l.drawn=!0,l.U.uDraw.value=1,l.popT=n.time),n.focus&&l.data.zone!==n.focus&&(n.focus=null);const c=V.find(E=>E.special);c&&(c.r=l,c.t0=n.time,c.oneWay=Ae(l.total/4.4,3.4,16),c.period=2*c.oneWay+2*c.pause,c.vis=0)}n.popKey="",it(),n.ready&&!n.raf&&wt(0)}function Yn(){return $.map(o=>({id:o.data.id,name:o.data.anchor?"Condado Quetzal (Quezaltepeque)":o.data.name,department:o.data.department,zone:o.data.zone,km:o.data.km,minutes:o.data.minutes,flete:Wn(o.data.zone),anchor:!!o.data.anchor})).sort((o,l)=>o.km-l.km)}function wn(o,l=!1){if(!n.ready){n.pending.push(()=>wn(o,l));return}if(n.selected=o&&U.has(o)?o:null,l&&n.selected&&typeof e.onSelect=="function"){const c=Ie[o];e.onSelect({id:o,name:U.get(o).name,km_from_quarry_approx:(c==null?void 0:c.km)??null,zone:(c==null?void 0:c.zone)??null,capital:(c==null?void 0:c.capital)??null,flete:Wn(c==null?void 0:c.zone)})}}function Jt(o,l,c){const E=l*o.total,P=o.cum;let y=0,u=P.length-1;for(;u-y>1;){const b=y+u>>1;P[b]<=E?y=b:u=b}const L=P[u]-P[y]||1,A=(E-P[y])/L;return c[0]=o.pts[y][0]+(o.pts[u][0]-o.pts[y][0])*A,c[1]=o.pts[y][1]+(o.pts[u][1]-o.pts[y][1])*A,c}const en=o=>{o=Ae(o,0,1);const l=1.9;return 1+(l+1)*Math.pow(o-1,3)+l*Math.pow(o-1,2)},Qe=[0,0],xt=[0,0];function Kn(o){n.time+=r?o:0,R.uTime.value=n.time;const l=n.time;if(n.deptIntroT>=0){n.deptIntroT+=o;for(const b of U.values())b.grow=.02+.98*bo((n.deptIntroT-b.growDelay)/.9);n.deptIntroT>2&&(n.deptIntroT=-1)}if(n.introT>=0){n.introT+=o;let b=!0;for(const z of $){const W=Gt((n.introT-z.startAt)/z.drawDur);z.U.uDraw.value=W,W>=1&&!z.drawn&&(z.drawn=!0,z.popT=l),W<1&&(b=!1)}{const z=Math.max(.001,en((n.introT-.35)/.55));for(const W of le)W.scale.setScalar(z)}b&&(n.introT=-1,n.introDone=!0,n.featT=0)}if(r&&n.introDone&&!n.hoverRoute&&!n.pinned){if(n.featT-=o,n.featT<=0){const b=$.filter(ut);b.length&&(n.featIdx=(n.featIdx+1+Math.floor(b.length/3))%b.length,n.featured=b[n.featIdx]),n.featT=4.2}}else(n.hoverRoute||n.pinned)&&(n.featured=null);for(const b of U.values()){const z=b.id===n.hoverDept&&!n.hoverRoute,W=b.id===n.selected?.7:z?.55:0;b.lift=a?W:Le(b.lift,W,10,o),b.group.position.y=b.lift,b.group.scale.y=b.grow,b.capMat.userData.uHl.value=Le(b.capMat.userData.uHl.value,z?1:0,12,o)}const c=nt();let E=0,P=0;for(const b of $){const z=ut(b);z&&(E+=b.data.km,P++);const W=z?c&&b!==c?.35:1:.12;b.opacity=a?W:Le(b.opacity,W,8,o),b.hl=Le(b.hl,b===c?1:b===n.featured?.6:0,8,o),b.U.uOpacity.value=b.opacity,b.U.uHl.value=b.hl;const Z=b.popT<=-5?1:b.popT<0?0:en((l-b.popT)/.5),K=b===c||b===n.featured?1+.12*b.hl+(r?Math.sin(l*5)*.03*b.hl:0):1,H=Math.max(1e-4,Z*K*(.82+.18*b.opacity));b.pin.scale.set(b.pinBase.x*H,b.pinBase.y*H,1),b.pinMat.opacity=Ae(b.opacity*1.15,0,1),b.blob.visible=Z>.05}let y=0;if(X){const b=i?2.9:1.95;V.forEach((z,W)=>{const Z=z.r;let K,H;if(z.special?Z?(K=l-z.t0,H=K<z.period?1:0,H||(z.r=null)):(H=0,K=0):(H=Z.drawn&&ut(Z)?1:0,K=((l+z.offset)%z.period+z.period)%z.period),z.vis=Le(z.vis,H,6,o),!Z||z.vis<.01){xe.makeScale(0,0,0),X.setMatrixAt(W,xe),te.setMatrixAt(W,xe),ce.setMatrixAt(W,xe);return}let F,ee=!0,Y=!0;K<z.oneWay?F=Gt(K/z.oneWay):K<z.oneWay+z.pause?(F=1,Y=!1):K<2*z.oneWay+z.pause?(F=1-Gt((K-z.oneWay-z.pause)/z.oneWay),ee=!1):(F=0,Y=!1),Jt(Z,F,Qe);const ue=.8/Z.total;Jt(Z,Ae(F+(ee?ue:-ue),0,1),xt);const de=xt[0]-Qe[0],Ee=xt[1]-Qe[1];if(Math.hypot(de,Ee)>1e-4){let ke=Math.atan2(-Ee,de)-z.yaw;ke=Math.atan2(Math.sin(ke),Math.cos(ke)),z.yaw+=ke*(1-Math.exp(-14*o))}H&&Y&&y++;const be=b*Math.max(1e-4,Math.min(1,z.vis*1.3));$e.setFromAxisAngle(qn,z.yaw),ae.set(Qe[0],w+.06,Qe[1]),st.setScalar(be),xe.compose(ae,$e,st),X.setMatrixAt(W,xe);const _e=ee&&!(F>=1&&!Y);st.setScalar(_e?be:1e-4),xe.compose(ae,$e,st),te.setMatrixAt(W,xe),st.set(be*1.45,1,be*.78),ae.set(Qe[0]+.12*be,w+.07,Qe[1]+.1*be),xe.compose(ae,$e,st),ce.setMatrixAt(W,xe)}),X.instanceMatrix.needsUpdate=te.instanceMatrix.needsUpdate=ce.instanceMatrix.needsUpdate=!0}const u=n.pointer.inside&&!n.pointer.touch&&r?n.pointer.nx:0,L=n.pointer.inside&&!n.pointer.touch&&r?n.pointer.ny:0;n.parallax.x=Le(n.parallax.x,u,2,o),n.parallax.y=Le(n.parallax.y,L,2,o);const A=r?Math.sin(l*.1)*.018:0;if(gt(ve.polar-n.parallax.y*.035,ve.az+n.parallax.x*.06+A,ot),n.statsT+=o,e.onStats&&(n.statsT>.25||o===0)){n.statsT=0;const b={routes:P,km:Math.round(E),trucksActive:y},z=`${b.routes}|${b.km}|${b.trucksActive}`;if(z!==n.statsKey){n.statsKey=z;try{e.onStats(b)}catch(W){console.warn(W)}}}}function wt(o){Kn(o),I.updateMatrixWorld(),n.pointer.dirty&&Rt(),d.classList.contains("svm-on")&&it(),m.render(C,I),hn()}function tn(o){if(n.raf=0,n.destroyed||!n.visible||!n.tabVisible)return;const l=Math.min(.05,n.last?(o-n.last)/1e3:.016);n.last=o,wt(l),n.raf=requestAnimationFrame(tn)}function nn(){!n.raf&&n.ready&&n.visible&&n.tabVisible&&!n.destroyed&&(n.last=0,n.raf=requestAnimationFrame(tn))}function Ot(){n.raf&&cancelAnimationFrame(n.raf),n.raf=0}function Jn(){if(!n.introStarted&&(n.introStarted=!0,!(!r||e.intro===!1))){n.deptIntroT=0;for(const o of U.values())o.grow=.02;Kt()}}const bt=new IntersectionObserver(o=>{for(const l of o)n.visible=l.isIntersecting,n.visible?(n.ready&&Jn(),nn()):Ot()},{threshold:.12}),on=()=>{n.tabVisible=!document.hidden,n.tabVisible?nn():Ot()};document.addEventListener("visibilitychange",on);const an=new ResizeObserver(()=>Xe()),h=Promise.all([fetch(e.geoUrl).then(o=>{if(!o.ok)throw new Error("GeoJSON "+o.status);return o.json()}),fetch(e.routesUrl).then(o=>{if(!o.ok)throw new Error("rutas "+o.status);return o.json()})]).then(([o,l])=>{if(n.destroyed)return x;if(Zn(o,l),r&&e.intro!==!1){for(const c of U.values())c.grow=.02;for(const c of le)c.scale.setScalar(.001)}else{n.introDone=!0;for(const c of $)c.drawn=!0,c.U.uDraw.value=1,c.popT=-10}return n.ready=!0,Xe(),an.observe(t),bt.observe(t),n.pending.splice(0).forEach(c=>c()),typeof e.onReady=="function"&&e.onReady(x),x}).catch(o=>{throw console.warn("[sv-map]",o),o});h.catch(()=>{});function T(){var o,l;if(!n.destroyed){n.destroyed=!0,Ot(),bt.disconnect(),an.disconnect(),document.removeEventListener("visibilitychange",on),Fe.removeEventListener("pointermove",qe),Fe.removeEventListener("pointerleave",kt),Fe.removeEventListener("pointerdown",Xt),Fe.removeEventListener("pointerup",Qt);for(const c of j)(o=c.dispose)==null||o.call(c);for(const c of[X,te,ce])c==null||c.dispose();S.dispose(),O.dispose(),m.dispose(),(l=m.forceContextLoss)==null||l.call(m),g.remove()}}const x={ready:h,destroy:T,resize:()=>Xe(),focusZone:yn,playIntro:Kt,showDestination:xn,listDestinations:Yn,select:(o,l=!1)=>wn(o,l),get selected(){return n.selected},get mode(){return"routes"},get theme(){return"light"},get state(){var o;return{ready:n.ready,visible:n.visible,running:!!n.raf,introDone:n.introDone,focus:n.focus,pinned:((o=n.pinned)==null?void 0:o.data.id)??null}}};return x}function Hi(){try{const t=document.createElement("canvas");return!!(t.getContext("webgl2")||t.getContext("webgl"))}catch{return!1}}function Ni(t,e,a){getComputedStyle(t).position==="static"&&(t.style.position="relative");const i=document.createElement("div");i.className="svm-root svm-fallback",t.appendChild(i);const r="http://www.w3.org/2000/svg",p=document.createElementNS(r,"svg");p.setAttribute("width","100%"),p.setAttribute("height","100%"),p.setAttribute("preserveAspectRatio","xMidYMid meet"),p.style.position="absolute",p.style.inset="0",i.appendChild(p);const v=["#2c6ce2","#22529f","#1d4177","#19335b","#162a45"],f=S=>{var I,B,k;return S==="la-libertad"?0:(((I=Ie[S])==null?void 0:I.km)??999)<50?1:(((B=Ie[S])==null?void 0:B.km)??999)<60?2:(((k=Ie[S])==null?void 0:k.km)??999)<110?3:4},w=new Map;let g=null,s=null,d=!1;const m=[],M=()=>{for(const[S,I]of w){const B=S===g;I.setAttribute("fill",B?se.brand:a==="select"?g?"#142233":"#1f3a5a":v[f(S)]),I.setAttribute("stroke",B?"#dff1ff":"rgba(124,196,255,.45)")}for(const S of m)S.el.setAttribute("opacity",!s||S.zone===s?.95:.1)},C=Promise.all([fetch(e.geoUrl).then(S=>S.json()),fetch(e.routesUrl).then(S=>S.json())]).then(([S,I])=>{if(d)return O;const B=[];for(const $ of S.features)for(const G of $.geometry.type==="Polygon"?[$.geometry.coordinates]:$.geometry.coordinates)B.push(...G[0]);const k=Ao().fitExtent([[8,8],[992,492]],{type:"MultiPoint",coordinates:B});p.setAttribute("viewBox","0 0 1000 500");const R=$=>"M"+$.map(G=>k(G).map(V=>V.toFixed(1)).join(",")).join("L")+"Z";for(const $ of S.features){const G=$.properties.id,V=document.createElementNS(r,"path");V.setAttribute("d",($.geometry.type==="Polygon"?[$.geometry.coordinates]:$.geometry.coordinates).map(q=>R(q[0])).join("")),V.setAttribute("stroke-width","1"),a==="select"&&(V.style.cursor="pointer",V.addEventListener("click",()=>O.select(G,!0)));const j=document.createElementNS(r,"title");j.textContent=$.properties.name,V.appendChild(j),p.appendChild(V),w.set(G,V)}if(a==="routes")for(const $ of I.routes){const G=document.createElementNS(r,"polyline");G.setAttribute("points",$.coordinates.map(V=>k(V).map(j=>j.toFixed(1)).join(",")).join(" ")),G.setAttribute("fill","none"),G.setAttribute("stroke",$.anchor?se.amber:se.blueLight),G.setAttribute("stroke-width","2"),p.appendChild(G),m.push({el:G,zone:$.zone})}const n=k([I.origin.lon,I.origin.lat]),U=document.createElementNS(r,"circle");return U.setAttribute("cx",n[0]),U.setAttribute("cy",n[1]),U.setAttribute("r",6),U.setAttribute("fill",se.amber),p.appendChild(U),M(),a==="routes"&&e.onStats&&e.onStats({routes:I.routes.length,km:Math.round(I.routes.reduce(($,G)=>$+G.km,0)),trucksActive:0}),typeof e.onReady=="function"&&e.onReady(O),O});C.catch(S=>console.warn("[sv-map]",S));const O={ready:C,destroy(){d=!0,i.remove()},resize(){},playIntro(){},focusZone(S){s=S&&Vt[S]?S:null,M()},select(S,I=!1){if(!(S&&!Ie[S])&&(g=S||null,M(),I&&S&&typeof e.onSelect=="function")){const B=Ie[S];e.onSelect({id:S,name:B.name,km_from_quarry_approx:B.km,zone:B.zone,capital:B.capital,flete:Wn(B.zone)})}},get selected(){return g},get mode(){return a},get state(){return{ready:!0,fallback:!0}}};return e.selected&&O.select(e.selected),O}export{Ie as DEPARTMENTS,Je as LIGHT_PALETTE,Vt as ZONES,sr as default,Wn as fleteForZone,rr as kmForDepartment,sr as mountSVMap,ar as zoneForDepartment};
