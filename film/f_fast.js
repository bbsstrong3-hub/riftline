/* FAST DRAWING: same picture, much less arithmetic (must load before the materials are compiled) */
'use strict';
(function(){const C=THREE.ShaderChunk;
// one random number per pixel and per sub-picture; the sum of the sub-pictures smooths it
C.cube_uv_reflection_fragment='float gRnd=.5,gRnd2=.5;\n'+C.cube_uv_reflection_fragment
 .replace(/vec2 f = fract\( uv \);[\s\S]*?return mix\( tm, bm, f\.y \);/,`uv=floor(uv+vec2(gRnd,gRnd2))+.5;if(face>2.0){uv.y+=faceSize;face-=3.0;}uv.x+=face*faceSize;if(mipInt<cubeUV_maxMipLevel)uv.y+=2.0*cubeUV_maxTileSize;uv.y+=filterInt*2.0*cubeUV_minTileSize;uv.x+=3.0*max(0.0,cubeUV_maxTileSize-2.0*faceSize);uv*=texelSize;return envMapTexelToLinear(texture2D(envMap,uv)).rgb;`)
 .replace(/vec4 textureCubeUV\([\s\S]*\}\s*#endif/,`vec4 textureCubeUV(sampler2D envMap,vec3 sampleDir,float roughness){float mip=clamp(roughnessToMip(roughness),m0,cubeUV_maxMipLevel);return vec4(bilinearCubeUV(envMap,sampleDir,floor(mip+gRnd2*.999)),1.0);}
#endif`);
C.shadowmap_pars_fragment=C.shadowmap_pars_fragment.replace(/#if defined\( SHADOWMAP_TYPE_PCF \)[\s\S]*?#elif defined\( SHADOWMAP_TYPE_PCF_SOFT \)/,`#if defined( SHADOWMAP_TYPE_PCF )
 {float an=6.2832*gRnd;vec2 d=vec2(cos(an),sin(an))*shadowRadius/shadowMapSize,e=vec2(-d.y,d.x)*.62;
 shadow=(texture2DCompare(shadowMap,shadowCoord.xy+d,shadowCoord.z)+texture2DCompare(shadowMap,shadowCoord.xy-d*.85,shadowCoord.z)+texture2DCompare(shadowMap,shadowCoord.xy+e,shadowCoord.z)+texture2DCompare(shadowMap,shadowCoord.xy-e*.5,shadowCoord.z))*.25;}
#elif defined( SHADOWMAP_TYPE_PCF_SOFT )`);
C.lights_fragment_begin=`{float q0=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float sd=dot(directionalLights[0].color,vec3(1.));sd=fract(directionalLightShadows[0].shadowRadius*1000.);gRnd=fract(q0+sd*7.);gRnd2=fract(q0*1.7+gl_FragCoord.x*.37+gl_FragCoord.y*.61+sd*3.);}\n`+C.lights_fragment_begin
 .replace('getPointDirectLightIrradiance( pointLight, geometry, directLight );','if(pointLight.color.r+pointLight.color.g+pointLight.color.b>0.0){getPointDirectLightIrradiance( pointLight, geometry, directLight );')
 .replace(/(getPointShadow[\s\S]*?#endif\s*)RE_Direct\( directLight, geometry, material, reflectedLight \);/,'$1RE_Direct( directLight, geometry, material, reflectedLight );}');
})();
