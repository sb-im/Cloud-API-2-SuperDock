/* SuperDock cockpit compatibility reviewed capability adapter.
 * Runtime adapter for uranus-fe:4173880; original vendor assets stay unchanged.
 * S25M4/M4E and S25M400(S)/M400 use their own RC rules; S24M3/M3M uses a separate M3 profile.
 * Profiles: m4e-rc-capabilities.json and m400-rc-capabilities.json; firmware exclusions and existing dock rules are preserved.
 * RC-specific takeoff/landing frontCapabilities and device identity are not copied.
 * This is a UI capability declaration, not a grant of flight/control authority.
 */
(function (root) {
  'use strict';
  const API = 'SuperDockCockpitCompat';
  const QUEUE = 'webpackJsonp_cockpit-app';
  if (root[API]) return;
  const pins = Object.freeze({
    7789:'1b2251d84aaa0a8b329fb71e0e0463ef6b75ab67d645795e11551b501c031a11',
    73152: '6e0471337e1e5a930871b13bc572b4fbe556fa312ef3d9c0039dc41e491e6360',
    58589: '0bb855bb1cee0f2b73661f1e6f4f2d60da9174b72faa11e984769f7835ccc4fc',
    87232: '2789736772a19ceef5019c1c05a7136b9b9681b2fe7e1945dd7d42a04933412a',
    48371: '5dce600c551cadc91d48adf8940c1eeda87ea69f6dd704eb5e443401c7a3fa1a',
    95341: '412581d36e7cfca910ac5e6403d3d65ebe619895d635d8081ce749f9f5c69876',
    78410: '8870a473e8cf674092d7cd55ecb5e165cfe0b0359c963b5dff9ad652369558c5',
    24089: 'ceb46d569f2f6c9ca01e598aa0d3d44404788d09ebaa1725fd7ff22c0ccfe4ba'
  });
  // Captured from the same pinned SDK's RC-mode M4E instance on 2026-10-22.
  // Regenerate from m4e-rc-capabilities.json when intentionally updating this profile.
  const rcM4ECapabilities = {
    "photo": {
      "versionRequired": "none"
    },
    "record": {
      "versionRequired": "none"
    },
    "gimbalMouseDrag": {
      "versionRequired": "none"
    },
    "switchLenType": {
      "versionRequired": "none"
    },
    "doubleClickAim": {
      "versionRequired": "none"
    },
    "switchCameraMode": {
      "versionRequired": "none"
    },
    "gimbalReset": {
      "versionRequired": "none"
    },
    "lowLightPhoto": {
      "versionRequired": "none"
    },
    "zoomFrame": {
      "versionRequired": "none"
    },
    "poi": {
      "versionRequired": "none"
    },
    "waterMark": {
      "versionRequired": "none"
    },
    "fog": {
      "versionRequired": "none"
    },
    "aiRecognition": {
      "versionRequired": "none"
    },
    "aiSPZ": {
      "versionRequired": "none"
    },
    "manualFlight": {
      "versionRequired": "none"
    },
    "aperture": {
      "versionRequired": "none"
    },
    "iso": {
      "versionRequired": "none"
    },
    "autoIso": {
      "versionRequired": "none"
    },
    "shutter": {
      "versionRequired": "none"
    },
    "switchCameraExposureMode": {
      "versionRequired": "none"
    },
    "changeDockFpv": {
      "versionRequired": "none"
    },
    "focus": {
      "versionRequired": "none"
    },
    "ev": {
      "versionRequired": "none"
    },
    "boundingZoom": {
      "versionRequired": "none"
    },
    "panoramicPhoto": {
      "versionRequired": "none"
    },
    "seiData": {
      "versionRequired": "none"
    },
    "volcLive": {
      "versionRequired": "none"
    },
    "psdkDrcDataSupport": {
      "droneFirmwareVersion": [
        "12.00.0107",
        "12.01.0606"
      ],
      "versionRequired": "versionForbid"
    },
    "drcChannel": {
      "versionRequired": "none"
    },
    "laserRanging": {
      "versionRequired": "none"
    },
    "stealthMode": {
      "versionRequired": "none"
    },
    "nightLight": {
      "versionRequired": "none"
    },
    "SpotOn": {
      "versionRequired": "none"
    },
    "NightSceneMode": {
      "versionRequired": "none"
    },
    "algorithmDehaze": {
      "versionRequired": "versionForbid"
    },
    "cameraSettingsReset": {
      "versionRequired": "versionForbid"
    },
    "infraredSuperResolution": {
      "versionRequired": "versionForbid"
    },
    "ar": {
      "versionRequired": "none"
    },
    "ar_street": {
      "versionRequired": "none"
    },
    "photoResolution": {
      "versionRequired": "versionForbid"
    },
    "recordResolution": {
      "versionRequired": "versionForbid"
    },
    "WaylineInflight": {
      "droneFirmwareVersion": [
        "12.00.0107",
        "12.01.0606"
      ],
      "versionRequired": "versionForbid"
    },
    "multiStrobeMode": {
      "droneFirmwareVersion": [
        "12.00.0107",
        "12.01.0606"
      ],
      "versionRequired": "versionForbid"
    },
    "wideFieldMode": {
      "droneFirmwareVersion": [
        "12.00.0107",
        "12.01.0606"
      ],
      "versionRequired": "versionForbid"
    },
    "lightGimbalCtl": {
      "droneFirmwareVersion": [
        "12.00.0107",
        "12.01.0606"
      ],
      "versionRequired": "versionForbid"
    },
    "emergencyLanding": {
      "versionRequired": "versionForbid"
    },
    "isIrGainModeUltraHD": {
      "versionRequired": "versionForbid"
    },
    "scheduledPhoto": {
      "versionRequired": "versionForbid"
    },
    "cameraStorageSet": {
      "versionRequired": "versionForbid"
    },
    "mechanicalShutter": {
      "versionRequired": "versionForbid"
    },
    "cameraUndistorted": {
      "versionRequired": "versionForbid"
    },
    "linkageZoom": {
      "versionRequired": "versionForbid"
    },
    "aiIdentifySet": {
      "droneFirmwareVersion": [
        "12.00.0107",
        "12.01.0606"
      ],
      "versionRequired": "versionForbid"
    },
    "endToEndDelayReport": {
      "versionRequired": "versionForbid"
    },
    "assistantLive": {
      "versionRequired": "versionForbid"
    },
    "IsWatermarkAndFogSupportDrc": {
      "versionRequired": "none"
    },
    "lowerReturnAndTargetAltitude": {
      "versionRequired": "none"
    },
    "videoResolutionSet": {
      "versionRequired": "none"
    },
    "droneFormatReset": {
      "droneFirmwareVersion": [
        "12.00.0107",
        "12.01.0606",
        "12.01.0607",
        "13.01.0010"
      ],
      "versionRequired": "versionForbid"
    },
    "aiAlert": {
      "versionRequired": "none"
    },
    "AILLMSearch": {
      "versionRequired": "none"
    },
    "LiveViewRngDistanceRuler": {
      "dockFirmwareVersion": [
        "12.00.0107",
        "12.01.0606",
        "12.01.0607",
        "13.01.0010"
      ],
      "versionRequired": "versionForbid"
    },
    "IrFormatSet": {
      "droneFirmwareVersion": [
        "12.00.0107",
        "12.01.0606",
        "12.01.0607",
        "13.01.0010",
        "14.01.0012",
        "14.01.0010"
      ],
      "versionRequired": "versionForbid"
    },
    "waylineInFlightForAI": {
      "droneFirmwareVersion": [
        "12.00.0107",
        "12.01.0606",
        "12.01.0607",
        "13.01.0010",
        "14.01.0012",
        "14.01.0010"
      ],
      "versionRequired": "versionForbid"
    },
    "waylineInFlightForMegaphone": {
      "droneFirmwareVersion": [
        "12.00.0107",
        "12.01.0606",
        "12.01.0607",
        "13.01.0010",
        "14.01.0012",
        "14.01.0010"
      ],
      "versionRequired": "versionForbid"
    },
    "SupportMapping3dFastReconstruction": {
      "droneFirmwareVersion": [
        "12.00.0107",
        "12.01.0606",
        "12.01.0607",
        "13.01.0010",
        "14.01.0012",
        "14.01.0010"
      ],
      "versionRequired": "versionForbid"
    },
    "AiInsideWithAlarm": {
      "droneFirmwareVersion": [
        "12.00.0107",
        "12.01.0606",
        "12.01.0607",
        "13.01.0010",
        "14.01.0012",
        "14.01.0010",
        "14.03.0009",
        "14.03.0012"
      ],
      "versionRequired": "versionForbid"
    },
    "UltraHdPanorama": {
      "droneFirmwareVersion": [
        "12.00.0107",
        "12.01.0606",
        "12.01.0607",
        "13.01.0010",
        "14.01.0012",
        "14.01.0010",
        "14.03.0009",
        "14.03.0012",
        "16.01.0006"
      ],
      "versionRequired": "versionForbid"
    }
  };
  // M400 reference captured from the current SDK runtime, independently of M4E.
  const rcM400Capabilities = {
  "photo": {
    "versionRequired": "none"
  },
  "record": {
    "versionRequired": "none"
  },
  "gimbalMouseDrag": {
    "versionRequired": "none"
  },
  "switchLenType": {
    "versionRequired": "none"
  },
  "doubleClickAim": {
    "versionRequired": "none"
  },
  "switchCameraMode": {
    "versionRequired": "none"
  },
  "gimbalReset": {
    "versionRequired": "none"
  },
  "lowLightPhoto": {
    "versionRequired": "none"
  },
  "zoomFrame": {
    "versionRequired": "none"
  },
  "poi": {
    "versionRequired": "none"
  },
  "waterMark": {
    "versionRequired": "none"
  },
  "aiRecognition": {
    "versionRequired": "none"
  },
  "mouseFirstAngle": {
    "versionRequired": "forbid"
  },
  "manualFlight": {
    "versionRequired": "none"
  },
  "assistantLive": {
    "versionRequired": "none"
  },
  "changeDockFpv": {
    "versionRequired": "none"
  },
  "laserRanging": {
    "versionRequired": "none"
  },
  "focus": {
    "versionRequired": "none"
  },
  "ev": {
    "versionRequired": "none"
  },
  "boundingZoom": {
    "versionRequired": "none"
  },
  "panoramicPhoto": {
    "versionRequired": "none"
  },
  "lowerReturnAndTargetAltitude": {
    "versionRequired": "none"
  },
  "drcChannel": {
    "versionRequired": "none"
  },
  "aperture": {
    "versionRequired": "none"
  },
  "iso": {
    "versionRequired": "none"
  },
  "shutter": {
    "versionRequired": "none"
  },
  "switchCameraExposureMode": {
    "versionRequired": "none"
  },
  "stealthMode": {
    "versionRequired": "none"
  },
  "nightLight": {
    "versionRequired": "none"
  },
  "cameraUndistorted": {
    "versionRequired": "none"
  },
  "mechanicalShutter": {
    "versionRequired": "none"
  },
  "ar": {
    "versionRequired": "none"
  },
  "ar_street": {
    "versionRequired": "none"
  },
  "seiData": {
    "versionRequired": "none"
  },
  "volcLive": {
    "versionRequired": "none"
  },
  "emergencyLanding": {
    "versionRequired": "none"
  },
  "recordResolution": {
    "versionRequired": "none"
  },
  "cameraStorageSet": {
    "versionRequired": "none"
  },
  "videoResolutionSet": {
    "versionRequired": "none"
  },
  "scheduledPhoto": {
    "versionRequired": "none"
  },
  "linkageZoom": {
    "versionRequired": "none",
    "cameraIndexDisabled": [
      82
    ]
  },
  "NightSceneMode": {
    "versionRequired": "none"
  },
  "psdkDrcDataSupport": {
    "versionRequired": "none"
  },
  "splitFlightAndPayloadControl": {
    "versionRequired": "none"
  },
  "aiSPZ": {
    "versionRequired": "none"
  },
  "multiPayloadLive": {
    "versionRequired": "none"
  },
  "fog": {
    "versionRequired": "none"
  },
  "MultiPayloadCtl": {
    "versionRequired": "none"
  },
  "MultiGatewaySwitch": {
    "versionRequired": "none"
  },
  "MultiGatewayCtl": {
    "versionRequired": "none"
  },
  "yawChange": {
    "versionRequired": "none"
  },
  "gimbalLock": {
    "versionRequired": "none"
  },
  "SearchLightGimbalDisabled": {
    "versionRequired": "none"
  },
  "autoIso": {
    "versionRequired": "none"
  },
  "LightingMode": {
    "versionRequired": "none"
  },
  "SpotOn": {
    "versionRequired": "none"
  },
  "LiveLinkSwitch": {
    "versionRequired": "none"
  },
  "BirdViewDataFromDrc": {
    "versionRequired": "none"
  },
  "IsWatermarkAndFogSupportDrc": {
    "versionRequired": "none"
  },
  "aiIdentifySet": {
    "versionRequired": "versionForbid"
  },
  "aiAlert": {
    "versionRequired": "none"
  },
  "AILLMSearch": {
    "versionRequired": "none"
  },
  "LiveViewRngDistanceRuler": {
    "versionRequired": "none"
  },
  "HsiLidarDroneIcon": {
    "droneFirmwareVersion": [
      "14.01.0011",
      "14.01.0906",
      "14.03.0707"
    ],
    "versionRequired": "none"
  },
  "MultiSensorRadar": {
    "droneFirmwareVersion": [
      "14.01.0011",
      "14.01.0906",
      "14.03.0707"
    ],
    "versionRequired": "none"
  },
  "WaylineInflight": {
    "droneFirmwareVersion": [
      "14.01.0011",
      "14.01.0906",
      "14.03.0707"
    ],
    "versionRequired": "versionForbid"
  },
  "waylineInFlightForAI": {
    "droneFirmwareVersion": [
      "14.01.0011",
      "14.01.0906",
      "14.03.0707"
    ],
    "versionRequired": "versionForbid"
  },
  "waylineInFlightForMegaphone": {
    "droneFirmwareVersion": [
      "14.01.0011",
      "14.01.0906",
      "14.03.0707"
    ],
    "versionRequired": "versionForbid"
  },
  "SupportMapping2dFastReconstruction": {
    "droneFirmwareVersion": [
      "14.01.0011",
      "14.01.0906",
      "14.03.0707"
    ],
    "versionRequired": "versionForbid"
  },
  "SupportMapping3dFastReconstruction": {
    "droneFirmwareVersion": [
      "14.01.0011",
      "14.01.0906",
      "14.03.0707"
    ],
    "versionRequired": "versionForbid"
  },
  "irZoom": {
    "versionRequired": "none"
  },
  "irThermometer": {
    "versionRequired": "none"
  },
  "IrAIRecognition": {
    "versionRequired": "none"
  }
};
  const m400FpvCapabilities = {...rcM400Capabilities,
    assistantLive: {versionRequired:'forbid'}, fpvLive: {versionRequired:'none'}};
  const targets = [
    {module:58589, exported:'T', gateway:'3-88104-0', drone:'0-99-0', profile:rcM4ECapabilities},
    {module:73152, exported:'E', gateway:'3-88105-0', drone:'0-103-0', profile:m400FpvCapabilities},
    {module:73152, exported:'E', gateway:'3-88106-0', drone:'0-103-0', profile:m400FpvCapabilities}
  ];
  const state = {version:'1.8.5-m400-fpv', phase:'waiting', reason:null, constructed:0, matched:0, patched:0};
  const off = new URL(root.location.href).searchParams.get('superdock_compat') === 'off';
  Object.defineProperty(root, API, {value:Object.freeze({status:()=>({...state}), liveStatus:()=>off?{phase:'disabled'}:live.status(), m3mStatus:()=>off?{phase:'disabled'}:m3m.status()}), configurable:true});
  if (off) { state.phase='disabled'; return; }

  // Synchronous SHA-256: Webpack registration cannot await WebCrypto. No network.
  function sha256(source) {
    const data=new TextEncoder().encode(source), n=Math.ceil((data.length+9)/64)*64;
    const bytes=new Uint8Array(n); bytes.set(data); bytes[data.length]=128;
    const view=new DataView(bytes.buffer); view.setUint32(n-4,data.length*8);
    const h=new Uint32Array([0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19]);
    const k=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
    const rr=(x,b)=>(x>>>b)|(x<<(32-b)), w=new Uint32Array(64);
    for(let offset=0;offset<n;offset+=64){
      for(let i=0;i<16;i++) w[i]=view.getUint32(offset+4*i);
      for(let i=16;i<64;i++) {const x=w[i-15],y=w[i-2];w[i]=w[i-16]+(rr(x,7)^rr(x,18)^(x>>>3))+w[i-7]+(rr(y,17)^rr(y,19)^(y>>>10));}
      let [a,b,c,d,e,f,g,z]=h;
      for(let i=0;i<64;i++) {const t1=(z+(rr(e,6)^rr(e,11)^rr(e,25))+((e&f)^(~e&g))+k[i]+w[i])>>>0,t2=((rr(a,2)^rr(a,13)^rr(a,22))+((a&b)^(a&c)^(b&c)))>>>0;z=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b;b=a;a=(t1+t2)>>>0;}
      [a,b,c,d,e,f,g,z].forEach((v,i)=>{h[i]=(h[i]+v)>>>0;});
    }
    return Array.from(h,x=>x.toString(16).padStart(8,'0')).join('');
  }
  function createLivePolicy(root) {
  'use strict';
  const enabled = new URL(root.location.href).searchParams.get('superdock_live') === 'on';
  const validIndex = value => typeof value === 'string' && /^\d+-\d+-\d+$/.test(value);
  function context(store) {
    const topo = store?.selectedDeviceTopo;
    const host = topo?.host || store?.host;
    const gatewaySn = store?.selectedDeviceSn?.gatewaySn;
    const gateway = (topo?.parents || store?.parents || []).find(p => p.device_sn === gatewaySn);
    const target = enabled && host?.device_model?.key === '0-103-0' &&
      ['3-88105-0', '3-88106-0'].includes(gateway?.device_model?.key);
    const capacity = gateway?.thingProperties?.live_capacity || gateway?.device_state?.live_capacity;
    const device = capacity?.device_list?.find(d => d.sn === host?.device_sn);
    const sourceList = device?.camera_list || [];
    const cameras = (store?.host?.camera_list || host?.camera_list || []).filter(c =>
      validIndex(c.camera_index) && sourceList.some(s => s.camera_index === c.camera_index &&
        Number(s.coexist_video_number_max) >= 1 &&
        s.video_list?.some(v => typeof v.video_index === 'string' && v.video_index.length)));
    const rawMax = device?.coexist_video_number_max;
    const max = target && host?.device_online_status && gateway?.device_online_status &&
      Number.isInteger(rawMax) && rawMax > 0 && Number(capacity?.coexist_video_number_max) >= rawMax
      ? Math.min(2, rawMax, cameras.length) : 0;
    return {target, host, gateway, cameras, max};
  }
  function selection(store) { return store?.multipleLiveCameraList || []; }
  function selectedSecondary(store, kind) {
    const ctx = context(store), list = selection(store);
    if (!ctx.target || ctx.max < 2 || list.length !== 2) return null;
    const indices = list.map(x => x.camera_data?.camera_index);
    if (new Set(indices).size !== 2 || indices.some(i => !ctx.cameras.some(c => c.camera_index === i))) return null;
    const item = list.find(x => x.camera_type === kind);
    return item ? ctx.cameras.find(c => c.camera_index === item.camera_data?.camera_index) || null : null;
  }
  function cameraName(index, entries, translate, fallback) {
    if (!validIndex(index)) return fallback + ' (' + String(index ?? '') + ')';
    const [type, subType] = index.split('-').map(Number);
    const entry = entries.find(x => String(x.domain) === '1' && Number(x.type) === type &&
      (Number(x.sub_type) === subType || x.multi_sub_types?.some(s => Number(s) === subType)));
    if (entry) return translate(entry.i18n_key ?? entry.name);
    if (type === 31) return 'PSDK (' + index + ')';
    return fallback + ' (' + index + ')';
  }
  return Object.freeze({
    version: '0.1.0-candidate',
    enabled,
    context,
    maxSelected(store, vendorMax) { const c=context(store); return c.target ? c.max : vendorMax; },
    assistant(store, vendor) {
      const c=context(store);
      return c.target ? !!vendor && c.cameras.some(x => Number(x.camera_index.split('-')[0]) === 176) : vendor;
    },
    secondary(store, vendor, kind) {
      return context(store).target ? !!vendor && !!selectedSecondary(store, kind) : vendor;
    },
    secondaryCamera(store, vendor, kind) {
      return context(store).target ? selectedSecondary(store, kind) || undefined : vendor;
    },
    channelOptions(store, sn, kind, cameraIndex, mainKind, secondaryKind) {
      const c=context(store);
      if (!c.target || sn !== c.host?.device_sn || ![mainKind, secondaryKind].includes(kind)) return {};
      if (kind === secondaryKind && selectedSecondary(store, secondaryKind)?.camera_index !== cameraIndex)
        throw new Error('SuperDock secondary live requires two distinct selected sources and declared capacity >= 2');
      return {gatewaySn: c.gateway.device_sn, forceSwitch: false};
    },
    cameraName
  });

  }

/* M3M UI policy. Device reports remain authoritative; no commands or network calls. */
function createM3MPolicy() {
  'use strict';
  const droneModel = '0-77-2', dockModel = '3-88102-0', cameraIndex = '68-0-0';
  const labels = Object.freeze({rgb:'RGB', ndvi:'NDVI', ms_g:'绿光 G', ms_r:'红光 R', ms_re:'红边 RE', ms_nir:'近红外 NIR'});
  // Current native M3M cloud control has no verified RGB zoom/exposure/focus path.
  // Hardware RGB digital zoom support alone must not expose a working cloud control.
  const baseFeatures = new Set(['photo','record','gimbalMouseDrag','switchCameraMode','gimbalReset','manualFlight','emergencyLanding','drcChannel','poi','volcLive','endToEndDelayReport']);
  const spectral = new Set(['ndvi','ms_g','ms_r','ms_re','ms_nir']);
  function target(params) {
    if(params?.droneInfo?.modelKey !== droneModel) return false;
    const g=params.gatewayInfo, mode=params.runtimeOptions?.connectModel;
    return mode==='dock' && g?.type==='airport' && g?.modelKey===dockModel;
  }
  function context(store) {
    const topo=store?.selectedDeviceTopo, host=topo?.host || store?.host;
    const sn=store?.selectedDeviceSn?.gatewaySn;
    const gateway=(topo?.parents || store?.parents || []).find(x=>x.device_sn===sn) ||
      (store?.gateway && store.gateway.device_sn===sn ? store.gateway : undefined);
    const matches=host?.device_model?.key===droneModel && gateway?.device_model?.key===dockModel &&
      gateway?.device_model?.class==='airport';
    const camera=store?.currentCameraInLive;
    return {target:matches,host,gateway,camera};
  }
  function lensOptions(camera) {
    if(camera?.camera_index!==cameraIndex) return [];
    const video=camera.video_list?.[0];
    if(!video || !Array.isArray(video.switchable_video_types)) return [];
    const available=new Set(video.switchable_video_types);
    // normal is the current M3M RGB stream alias; keep its wire value.
    const rgb=available.has('rgb')?'rgb':available.has('normal')?'normal':null;
    return [rgb,...Object.keys(labels).filter(type=>type!=='rgb')]
      .filter(type=>type && available.has(type))
      .map(type=>({type,label:type==='normal'?'RGB':labels[type]}));
  }
  function maySwitch(camera,type) { return lensOptions(camera).some(option=>option.type===type); }
  function capabilities(reference) {
    const result={};
    for(const [name,rule] of Object.entries(reference || {})) {
      if(baseFeatures.has(name) || name==='switchLenType') result[name]=JSON.parse(JSON.stringify(rule));
    }
    // Manufacturer dock flight profile; independent of RC/M3 camera rules.
    // Controls still use native permission, online and flight-state checks.
    result.manualFlight={versionRequired:'none'};
    result.poi={versionRequired:'none'};
    return result;
  }
  function featureAllowed(feature,camera) {
    if(feature==='switchLenType') return lensOptions(camera).length>1;
    if(!baseFeatures.has(feature)) return false;
    // The existing photograph/record UI handles storage, authority and online state.
    // The live spectral preview does not establish a separate controllable payload.
    return true;
  }
  function lensLabel(type,camera) { return labels[type] || (type==='normal' ? (camera?.camera_index===cameraIndex?'RGB':'主相机') : undefined); }
  return Object.freeze({droneModel,dockModel,cameraIndex,target,context,lensOptions,maySwitch,capabilities,featureAllowed,lensLabel,isSpectral:type=>spectral.has(type)});
}

/* M3M flight UI: use existing controls and authenticated HTTP; never publish motion on mount. */
function createM3MFlightUi({root,getVue,active,target,getCommand}) {
  const views=new Set(),clients=new WeakSet();
  const unref=x=>x && typeof x==='object' && 'value' in x?x.value:x;
  const identity=s=>[s?.selectedDeviceSn?.gatewaySn,s?.selectedDeviceSn?.droneSn].join('/');
  const mode=s=>s?.hostThingProperties?.mode_code ?? s?.host?.thingProperties?.mode_code ?? s?.selectedDeviceTopo?.host?.thingProperties?.mode_code;
  const online=s=>s?.droneOnlineStatus===true;
  const busy=v=>['queued','pending'].includes(v.state.value.phase);
  function live(v) {return !v.disposed && active() && target(v.store) && identity(v.store)===v.identity;}
  function set(v,phase,message,code=null) {if(live(v))v.state.value={phase,message,code};}
  function errorMessage(error,action) {
    const code=error?.code ?? error?.response?.data?.code;
    return `${action==='exit'?'退出 POI':'调整环绕速度'}未成功${code!=null?'（'+String(code)+'）':''}，请确认设备状态。`;
  }
  function runPoiSetup(run,owner,fail) {
    if(!active() || !target(owner.store))return run();
    // The published SDK receives this same public lodash object as its external import.
    // Capture only the throttle created synchronously by this pinned POI setup.
    const library=root.uranusLodash,original=library?.throttle,vue=getVue();
    if(typeof original!=='function'){fail('POI throttle unavailable');return run();}
    let disposed=false;const timers=[];
    const cancel=()=>{for(const timer of timers)timer.cancel?.();};
    vue.hi(()=>{disposed=true;cancel();});vue.wB(()=>identity(owner.store),cancel,{flush:'sync'});
    function throttle(callback,...args) {
      let scheduled;
      const timer=Reflect.apply(original,this,[function(...items) {
        const selected=scheduled;
        if(disposed || !active() || !target(owner.store) || identity(owner.store)!==selected
          || !online(owner.store) || mode(owner.store)!==20 || owner.poiView?.state.value.phase==='pending')return;
        return Promise.resolve().then(()=>{
          if(disposed || identity(owner.store)!==selected)return;
          return Reflect.apply(callback,this,items);
        }).catch(error=>{if(!disposed && owner.poiView)set(owner.poiView,'failed',errorMessage(error,'speed'),error?.code);});
      },...args]);timers.push(timer);
      const schedule=function(...items){scheduled=identity(owner.store);return Reflect.apply(timer,this,items);};
      schedule.cancel=()=>timer.cancel?.();schedule.flush=()=>timer.flush?.();return schedule;
    }
    library.throttle=throttle;
    try{return run();}finally{if(library.throttle===throttle)library.throttle=original;}
  }
  function attachDashboard(result,store) {
    const vue=getVue(),command=getCommand(),original=result.settingPanelShowKey;
    result.settingPanelShowKey=vue.EW(()=>{
      const before=unref(original),sn=store.selectedDeviceSn?.droneSn;
      const owner=command?.ownerRemoteControlStatus?.[sn];
      // A confirmed M3 command-flight uses KMZ internally, but belongs in the
      // native FlyToTaskInfo panel. Keep real OSD and every control guard intact.
      if(!active() || !target(store) || !online(store) || mode(store)!==3
        || before!=='waylineTask' || /[?&]panelShowKey=/.test(root.location?.search||'')
        || !owner?.isCommandFlightTask || !(owner.isTakeOff || owner.isFlyTo)
        || owner.canWaylineInterrupt || owner.canWaylineRecovery
        || unref(result.inFlightWayline) || unref(result.isMultiWaylineRunning))return before;
      return 'autoControl';
    });
  }
  function attachPoi(result,store,owner) {
    const vue=getVue(),state=vue.KR({phase:'idle',message:'',code:null});
    const view={store,identity:identity(store),state,disposed:false,serial:0,generation:0};views.add(view);owner.poiView=view;
    const valid=()=>live(view) && online(store) && mode(store)===20;
    owner.controlBusy=vue.EW(()=>busy(view));
    result.m3mFlightUiTarget=vue.EW(()=>active() && target(store));
    result.m3mPoiState=state;
    result.m3mPoiBusy=owner.controlBusy;
    result.m3mPoiDisabled=vue.EW(()=>!valid() || busy(view));
    const stopSpeed=result.changeSpeed,quit=result.onPoiQuit,adjust=result.changeValByMouse;
    result.m3mStopCircle=()=>{
      if(!valid() || busy(view) || typeof stopSpeed!=='function')return;
      // Use the original slider/throttle so its pending update also uses the new zero target.
      set(view,'queued','正在请求停止环绕…');
      try{Reflect.apply(stopSpeed,result,[.5]);}
      catch(error){set(view,'failed',errorMessage(error,'speed'),error?.code);}
    };
    result.onPoiQuit=async function(...args) {
      if(!target(store))return Reflect.apply(quit,this,args);
      if(!valid() || busy(view))return;
      const selected=view.identity,generation=view.generation;
      try{return await Reflect.apply(quit,this,args);}
      catch(error){if(live(view) && view.identity===selected && view.generation===generation)set(view,'failed',errorMessage(error,'exit'),error?.code);}
    };
    for(const [name,original] of [['changeSpeed',stopSpeed],['changeValByMouse',adjust]]) {
      if(typeof original!=='function')continue;
      result[name]=function(...args) {
        if(target(store) && (!valid() || busy(view)))return;
        return Reflect.apply(original,this,args);
      };
    }
    vue.hi?.(()=>{view.disposed=true;views.delete(view);});
    vue.wB?.(()=>identity(store),()=>{
      // The native component is reused on selection changes; old request results must not cross devices.
      view.identity=identity(store);view.serial++;view.generation++;
      state.value={phase:'idle',message:'',code:null};
    });
  }
  function observeClient(client) {
    if(!client || clients.has(client))return;clients.add(client);
    for(const verb of ['put','delete']) {
      const original=client[verb];if(typeof original!=='function')continue;
      client[verb]=function(...args) {
        const [url]=args,body=verb==='put'?args[1]:args[1]?.data;
        let path;try{const base=new URL(client.defaults?.baseURL||'/',root.location.href),resolved=new URL(url,base);if(resolved.origin===base.origin)path=resolved.pathname;}catch{}
        const action=verb==='put' && /^\/(gateway\/)?atc\/api\/v1\/flight-tasks\/poi-speed$/.test(path)?'speed':
          verb==='delete' && /^\/(gateway\/)?atc\/api\/v1\/flight-tasks\/poi-exit$/.test(path)?'exit':null;
        const found=action && [...views].filter(v=>live(v) && v.store.selectedDeviceSn?.gatewaySn===body?.device_sn);
        if(!found || found.length!==1)return Reflect.apply(original,this,args);
        const view=found[0],selected=view.identity;
        if(view.state.value.phase==='pending')return Promise.reject({code:'M3M_POI_REQUEST_PENDING'});
        const serial=++view.serial,stop=action==='speed' && body.speed===0;
        set(view,'pending',action==='exit'?'正在请求退出 POI…':stop?'正在请求停止环绕…':'正在调整环绕速度…');
        const next=[...args],index=verb==='put'?2:1;
        next[index]={...(args[index]||{}),timeout:args[index]?.timeout || client.defaults?.timeout || 10000};
        const current=()=>live(view) && view.identity===selected && view.serial===serial;
        return Promise.resolve().then(()=>{
          if(!current())throw {code:'M3M_SELECTION_CHANGED'};
          return Reflect.apply(original,this,next);
        }).then(response=>{
          if(!current())throw {code:'M3M_SELECTION_CHANGED'};
          const data=response?.data;
          if(!data || data.code!==0)throw {code:data?.code ?? 'M3M_POI_RESPONSE_UNKNOWN'};
          if(current())set(view,'accepted',action==='exit'?'退出请求已接受，等待设备状态。':stop?'停止环绕请求已接受，等待设备状态。':'调速请求已接受，等待设备状态。');
          return response;
        },error=>{throw error;}).catch(error=>{
          if(current())set(view,'failed',errorMessage(error,action),error?.code);
          throw error;
        });
      };
    }
  }
  const style={position:'absolute',left:'12px',bottom:'178px',zIndex:20,maxWidth:'300px',padding:'8px 10px',borderRadius:'6px',background:'rgba(25,29,36,.92)',color:'#fff',fontSize:'12px',pointerEvents:'auto'};
  const buttonStyle={padding:'5px 9px',border:'1px solid #66717f',borderRadius:'4px',background:'#293340',color:'#fff',cursor:'pointer'};
  function decorate(options,name,renderPin,hash,fail) {
    let vendorRender;
    const render=function(...args) {
      const node=Reflect.apply(vendorRender,this,args),ctx=args[0];
      if(!active() || !ctx.m3mFlightUiTarget)return node;
      const vue=getVue();let panel;
        panel=vue.bF('div',{class:'superdock-m3m-poi-tools',style:{...style,bottom:'270px'},onPointerdown:e=>e.stopPropagation(),onMousedown:e=>e.stopPropagation()},[
          vue.bF('div',{style:{display:'flex',gap:'8px'}},[
            vue.bF('button',{type:'button',style:buttonStyle,disabled:ctx.m3mPoiDisabled,onClick:ctx.m3mStopCircle},'停止环绕'),
            vue.bF('button',{type:'button',style:buttonStyle,disabled:ctx.m3mPoiDisabled,onClick:ctx.onPoiQuit},'退出 POI')]),
          ctx.m3mPoiState.message?vue.bF('div',{role:ctx.m3mPoiState.phase==='failed'?'alert':'status',style:{marginTop:'6px',lineHeight:'1.5'}},ctx.m3mPoiState.message):null
        ]);
      return vue.bF(vue.FK,null,[node,panel]);
    };
    Object.defineProperty(options,'render',{enumerable:true,configurable:true,get:()=>vendorRender?render:undefined,set(fn){
      vendorRender=fn;if(typeof fn!=='function'||hash(String(fn))!==renderPin)fail('Flight render fingerprint mismatch: '+name);
    }});
  }
  return {attachDashboard,attachPoi,observeClient,decorate,runPoiSetup};
}

  // S24M3/M3M: isolated RC/M3 reference, real device identity and live declarations.
  function createM3MRuntime() {
    const policy=createM3MPolicy();
    const enabled=new URL(root.location.href).searchParams.get('superdock_m3m')!=='off';
    const info={version:'1.3.3',phase:enabled?'waiting':'disabled',reason:null,constructed:0,components:[],payloadPanelAdapted:false};
    const m3ModulePins=Object.freeze({
      "14532":"51a9551f2f486d06ffec034920f05ca9981c2d380131209d4235b0571d73f088",
      "70033": "ce7eac364e04f23209483f104e8c4569171803eea7387da6b66a26e1f062e86c",
      "99042": "3cea5d96b7b7ffde92bd77532612ea6f62a5f8da9fe628cc346babcc509562db",
      "95341": "412581d36e7cfca910ac5e6403d3d65ebe619895d635d8081ce749f9f5c69876",
      "48371": "5dce600c551cadc91d48adf8940c1eeda87ea69f6dd704eb5e443401c7a3fa1a",
      "87232": "2789736772a19ceef5019c1c05a7136b9b9681b2fe7e1945dd7d42a04933412a",
      "78410": "8870a473e8cf674092d7cd55ecb5e165cfe0b0359c963b5dff9ad652369558c5",
      "7671": "650e170585b284bef2c225fc9138519adff76df372c4fd08294fb472a8af7d54",
      "24089": "ceb46d569f2f6c9ca01e598aa0d3d44404788d09ebaa1725fd7ff22c0ccfe4ba",
      "7243": "9fdb1f0fe7036198dfcf08ce7401700b79cee5c0296232f3c9e001004746a192"
});
    const m3FlightRenderPins=Object.freeze({"PoiConfigSetting": "137423caf3743f8ab4a0e6ca936641218ef2838ea700e81166f6c4d7b568d7b0"});
    const m3ComponentPins=Object.freeze({
      "LiveDashboard":"5b0aac118b827ea323edc4137e7edad7ccb31776f6577e7aebc7d2a9a125b775",
      "PoiConfigSetting":"76eb95a824c7bde2a4a4d20e16d060ad6e73d763754fb98732c66f18998340a6",

      "SwitchLensBtns": "6bd62750b6600540b0029d2d366fb13bbd0bb1623b5bf73fa75c4cd7cb0c62de",
      "CurrentLen": "b0e27f4904aa0b0779892edc2f65760e0144752477b7e5155cf80a6167788a6b",
      "CockpitRealtimeLiveMask": "3da88b9ac42bf0ec833b80893f524cf21f8ec5c5f1b398e4a4f67eb6edaddef3",
      "LiveCameraControlPanel": "d5c3b632aab629cb4099d5f0ce23c9ba2c537b2de417a010a95f285c1013c989",
      "Menubar": "aa4e943321cfe84e86fee71ffaba6fe49396447455c0b2d3cd957c8731f99662",
      "CockpitPayloadLiveWrapper": "472ef8784dcd6a5c1ef8f4cba79cc46a29dca6b9fa4124d0f332028ba032a50d"
});
    const seen=new WeakSet();
    let useTopo,useLive,useCommand,vue,frame=null;
    const active=()=>enabled && info.phase!=='unsupported';
    const target=store=>enabled && policy.context(store).target;
    function fail(reason) {info.phase='unsupported';info.reason=reason;root.console.warn('[SuperDock M3M] '+reason);}
    function storeNow() {try{return useTopo?.();}catch{return undefined;}}
    const flightUi=createM3MFlightUi({root,getVue:()=>vue,active,target,getCommand:()=>useCommand?.()});
    function rememberDefinition(use,name) {
      if(name==='topo')useTopo=use;
      else if(name==='live')useLive=use;
      else if(name==='command')useCommand=use;
    }
    function payloadPanelVisible(payload,store) {
      if(!active())return false;
      let live,command;try {live=useLive?.();command=useCommand?.();}catch{return false;}
      const camera=(store.multipleLiveCameraList||[]).find(x=>x.camera_type==='DronePayload');
      // Only classify the real M3M main camera; never grant authority or readiness.
      return !!(camera?.camera_data?.camera_index===policy.cameraIndex
        && store.currentCameraInLive?.camera_index===policy.cameraIndex
        && command?.drcChannelReady?.[store.selectedDeviceSn?.gatewaySn]
        && store.droneOnlineStatus && !live?.isFpvAndPayloadChange
        && (live?.isLivePlaying?.DronePayload || live?.isLensSwitching)
        && payload.gotPayloadControl && payload.isShowPayloadMask);
    }
    function rememberStore(store,name) {if(name==='topo' && frame)frame.store=store;}
    const deniedCameraFeatures=new Set(['Zoom','irZoom','zoomFrame','boundingZoom','doubleClickAim',
      'focus','FocusMode','ev','evConfigMTen','iso','autoIso','aperture','shutter','visibleLightCameraExposure',
      'switchCameraExposureMode','lowLightPhoto','panoramicPhoto','scheduledPhoto','scheduledPhotoInterval',
      'UltraHdPanorama','videoResolutionSet','PhotoResolution','RecordResolution','DualCameraResolution',
      'irThermometer','irFormatSet','IrFormatSet','irModeMix','irModePIP','infraredSuperResolution','isIrGainModeUltraHD',
      'linkageZoom','waterMark','cameraSettingPanel','mechanicalShutter','cameraUndistorted',
      'mouseFirstAngle','SpotOn','laserRanging','aiRecognition','aiSPZ','MultiModelRecognition']);
    function denied(feature,store) {
      if(!target(store))return false;
      if(feature==='switchLens'||feature==='switchLenType')
        return !active() || !policy.featureAllowed('switchLenType',store.currentCameraInLive);
      return deniedCameraFeatures.has(feature);
    }
    // Retain the native permission/storage/online checks; only add restrictions.
    function storeDefinition(args) {
      if(!enabled || !args[1]?.getters)return args;
      if(args[0]==='topo') {
        const original=args[1].getters.getGatewayThingVersion;
        if(typeof original!=='function')return args;
        if(sha256(String(original))!=='b40b03a7b44b217f853114b84cac693ae2294ef69e3bb7d95c5b4f55537afbe0') {
          fail('Gateway version getter fingerprint mismatch');return args;
        }
        return [args[0],{...args[1],getters:{...args[1].getters,getGatewayThingVersion() {
          if(!target(this))return Reflect.apply(original,this,[]);
          const gateway=policy.context(this).gateway;
          return gateway?.thingProperties?.thing_version || gateway?.device_state?.thing_version || '';
        }}},...args.slice(2)];
      }
      if(args[0]!=='payload')return args;
      const options=args[1],getters={...options.getters};
      const visibility=getters.isShowPayloadComponent;
      if(typeof visibility!=='function' || sha256(String(visibility))!=='e329bd3f8c63c88092f125d1965c586c1b0484d6ce062492cb25b70825d187be') {
        fail('Payload visibility getter fingerprint mismatch');
        getters.isShowPayloadComponent=function(...items) {
          return target(storeNow())?false:typeof visibility==='function'?Reflect.apply(visibility,this,items):false;
        };
      } else {
        getters.isShowPayloadComponent=function(...items) {
          const store=storeNow();
          return target(store)?payloadPanelVisible(this,store):Reflect.apply(visibility,this,items);
        };
        info.payloadPanelAdapted=true;
      }
      for(const [key,value] of Object.entries({isDisableUiInTheFeature:true,isEnableUiInTheFeature:false,
        isDisappearUiInTheFeature:true,isAppearUiInTheFeature:false,commandFailChecks:null})) {
        const original=getters[key];if(typeof original!=='function')continue;
        getters[key]=function(...items) {
          const vendor=Reflect.apply(original,this,items);
          if(typeof vendor!=='function')return vendor;
          return function(feature,...rest) {
            const result=Reflect.apply(vendor,this,[feature,...rest]);
            if(!denied(feature,storeNow()))return result;
            if(key==='commandFailChecks')return result?.length?result:[{showMessageText:'M3M 当前接入未开放此功能'}];
            return value;
          };
        };
      }
      return [args[0],{...options,getters},...args.slice(2)];
    }
    function keyboard(original,bindings,...args) {
      const owner=frame;
      if(!enabled || !owner || !Array.isArray(bindings))return original(bindings,...args);
      const guarded=bindings.map(binding=>{
        if(typeof binding.keyDown!=='function')return binding;
        return {...binding,keyDown:function(...items) {
          if(target(owner.store)) {
            if(owner.controlBusy?.value)return;
            if(!active() || owner.name==='SwitchLensBtns')return;
            if(owner.name==='LiveCameraControlPanel' && ![0,1].includes(owner.store.cameraMode))return;
          }
          return Reflect.apply(binding.keyDown,this,items);
        }};
      });
      return original(guarded,...args);
    }
    function guardChild(original,name) {
      return {name:'SuperDockM3MGuard'+name,inheritAttrs:false,props:original?.props,
        setup(props,context) {
          const store=storeNow();
          return ()=>target(store)?null:vue.bF(original,{...context.attrs,...props},context.slots);
        }};
    }
    function wrapComponent(original,options,...args) {
      const name=options?.name || options?.__name;
      if(!enabled || !m3ComponentPins[name])return original(options,...args);
      if(typeof options.setup!=='function'||sha256(String(options.setup))!==m3ComponentPins[name]) {
        fail('Component fingerprint mismatch: '+name);return original(options,...args);
      }
      const setup=options.setup,adapted={...options};
      if(m3FlightRenderPins[name])flightUi.decorate(adapted,name,m3FlightRenderPins[name],sha256,fail);
      if(name==='CockpitRealtimeLiveMask') {
        adapted.components={...options.components};
        for(const key of ['ZoomScale','ZoomFrame','IrZoom','IrThermometerLiveBox','FocusAimArea',
          'BoundingBoxZoom','MouseFirstAngle','SpotOn','LinkageZoom','AIRecognition','AISpzItem',
          'AIMouseRecommend','WaterMark','AimToolTip']) {
          if(adapted.components[key])adapted.components[key]=guardChild(adapted.components[key],key);
        }
      }
      adapted.setup=function(props,context) {
        const parent=frame,owner={name,store:storeNow()};frame=owner;
        let result;try {result=name==='PoiConfigSetting'?flightUi.runPoiSetup(()=>Reflect.apply(setup,this,[props,context]),owner,fail):Reflect.apply(setup,this,[props,context]);} finally {frame=parent;}
        if(!result || !owner.store) {fail('Component store unavailable: '+name);return result;}
        const isTarget=()=>target(owner.store),camera=()=>owner.store.currentCameraInLive;
        const computed=(key,get)=>{const before=result[key];result[key]=vue.EW(()=>isTarget()?get():before?.value);};
        const guard=(key,allowed=()=>false)=>{
          const before=result[key];if(typeof before!=='function')return;
          result[key]=function(...items){if(isTarget() && (!active()||!allowed(...items)))return;return Reflect.apply(before,this,items);};
        };
        if(name==='LiveDashboard') {
          flightUi.attachDashboard(result,owner.store);
        } else if(name==='PoiConfigSetting') {
          flightUi.attachPoi(result,owner.store,owner);
        } else if(name==='Menubar') {
          // This is navigation to ordinary dock missions, not an in-flight
          // wayline capability declaration. Do not expose WaylineInflight.
          computed('waylineVisible',()=>active() && owner.store.isCanFlight
            && result.isFeatureEnabled('wayline'));
          const openPlan=result.openPlan;
          result.openPlan=function(...items) {
            if(!isTarget())return Reflect.apply(openPlan,this,items);
            if(!active() || !owner.store.isCanFlight || !result.isFeatureEnabled('wayline'))return;
            root.open('/manager/flight-tasks','_blank','noopener,noreferrer');
            result.popVisible.value=false;
          };
        } else if(name==='SwitchLensBtns') {
          computed('switchBtn',()=>active() && policy.lensOptions(camera()).length>1
            ?policy.lensOptions(camera()).map(x=>({...x,shortcut:'',ai:false,disabledBySpz:false})):[]);
          const disabled=result.disabled;
          result.disabled=vue.EW(()=>!!disabled?.value || (isTarget() && (!active()||policy.lensOptions(camera()).length<2)));
          guard('handelSwitchCameraLen',type=>policy.maySwitch(camera(),type) && policy.lensOptions(camera()).length>1);
        } else if(name==='CockpitPayloadLiveWrapper') {
          const before=result.isShowCurrentLen;
          result.isShowCurrentLen=vue.EW(()=>{
            if(!isTarget() || camera()?.camera_index!==policy.cameraIndex
              || owner.store.currentCameraTypeInLive!=='normal')return before?.value;
            let live;try{live=useLive?.();}catch{return false;}
            return !!(active() && live?.judgeInLivePictureStatus?.inPicture && !live.isFpvAndPayloadChange);
          });
        } else if(name==='CurrentLen') {
          computed('videoTypeText',()=>policy.lensLabel(owner.store.currentCameraTypeInLive,camera())||'主相机');
        } else if(name==='LiveCameraControlPanel') {
          const modes=[result.CameraTypeEnum.Photo,result.CameraTypeEnum.Record],list=result.ModeTypeList;
          result.ModeTypeList=vue.EW(()=>isTarget()?(list.value||[]).filter(x=>modes.includes(x.type)):list.value);
          guard('cameraModeSelect',mode=>modes.includes(mode));guard('changeCameraTypeFnDebounce',mode=>modes.includes(mode));
          for(const key of ['takeLowLightPhotoThrottle','takePanoramicPhotoThrottle','endPanoramicPhotoDebounce',
            'takeScheduledPhotoThrottle','endScheduledPhotoDebounce','onSetPhotoInterval','onSetVideoResolution',
            'onSetUltraHdPanorama'])guard(key);
        } else if(name==='CockpitRealtimeLiveMask') {
          for(const key of ['debounceChangeZoom','handleChangeIrZoom','aimOperationDebounce','singleClickDebounce',
            'singleClickCoord','onUpdateCameraBoundingAreaInfo','handleLinkageZoom','mouseFirstAngleControl'])guard(key);
        }
        return result;
      };
      info.components.push(name);
      return original(adapted,...args);
    }
    function prepare(payload) {
      if(!active() || !Array.isArray(payload)||seen.has(payload))return;
      seen.add(payload);const modules=payload[1];if(!modules)return;
      if(!Object.prototype.hasOwnProperty.call(modules,70033))return;
      for(const [id,pin] of Object.entries(m3ModulePins)) {
        if(typeof modules[id]!=='function'||sha256(String(modules[id]))!==pin){fail('Module fingerprint mismatch: '+id);return;}
      }
      for(const id of [70033,7243,14532]) {
        const factory=modules[id];
        modules[id]=function(module,exports,require) {
          const vendor={};factory.call(this,module,vendor,require);const descriptors=Object.getOwnPropertyDescriptors(vendor);
          if(id===70033) {
            const Factory=vendor.l,Reference=require(99042).a;
            class M3M extends Reference {
              constructor(params) {
                super(params);
                const reference=new Reference({...params,droneInfo:{...params.droneInfo,modelKey:'0-77-0'},
                  runtimeOptions:{...params.runtimeOptions,connectModel:'rc'}});
                this.capabilities=policy.capabilities(reference.capabilities);
                this.frontCapabilities=[];
                // No borrowed M3E zoom range or vision storage target.
                this.staticConfig={...this.staticConfig,storageConfig:['current'],
                  opticalZoomConfig:{minZoomValue:1,maxZoomValue:1,configs:[]}};
                info.constructed++;
              }
              getFeatureStatus(feature) {
                const store=storeNow();
                if(!active() || !policy.featureAllowed(feature,target(store)?store.currentCameraInLive:undefined))return 'withoutCapability';
                return super.getFeatureStatus(feature);
              }
            }
            class M3MFactory extends Factory {
              static createDevice(params) {
                if(policy.target(params))return active()?new M3M(params):undefined;
                return Reflect.apply(Factory.createDevice,this,[params]);
              }
            }
            descriptors.l={enumerable:true,get:()=>M3MFactory};
          } else if(id===14532) {
            descriptors.W={enumerable:true,get:()=>function(...args) {
              const result=Reflect.apply(vendor.W,this,args);
              flightUi.observeClient(result?.request);return result;
            }};
          } else descriptors.zg={enumerable:true,get:()=>((...args)=>keyboard(vendor.zg,...args))};
          Object.defineProperties(exports,descriptors);if(active())info.phase='active';
        };
      }
      info.phase='prepared';
    }
    return {enabled,active,fail,prepare,wrapComponent,storeDefinition,rememberDefinition,rememberStore,
      setVue(value){vue=value;},status:()=>({...info,components:[...info.components]})};
  }

  // Runtime dual-live adapter. No vendor asset replacement, eval or source rewriting.
  function createLiveRuntime() {
    const enabled = new URL(root.location.href).searchParams.get('superdock_live') === 'on';
    const liveState = {version:'1.0.0', phase:enabled?'waiting':'disabled', reason:null,
      modules:[], components:[], setups:{}, starts:0};
    const modulePins = Object.freeze({
      8756:'0da8ac6cb3b2b771feda2a67f9ddf65a8fb30425b4046c78a3b1b2d7fc5b1822',
      79946:'ecc2bf2b23062091f335e03149690f269582a8f9f75e62b883aafdfd7ac7de5c',
      88418:'a5d8eeaa2d0310cd893064916ba5fe8b419e72576a1302fc4ea16a408f8afe6e',
      11557:'d74837c407506e60046787da6c1e754fa31b3a44dd8403c2dbf98d6e4abcda32',
      65943:'41c8100fe7e7e26db86597da3cc9cc14e13a301721d393f1cac1badf26b268f7',
      54765:'c4231bdd7dcf2f225818a2edac71239fbc7760931b0d13bd91e44309e21084e8'
    });
    const componentPins = Object.freeze({
      LiveLinkSwitchModal:'783784534d1f9d9d77f0f294be38fb18933d2e7695231c2e22e302e477bca9d3',
      FpvContainer:'7c94584129b968911e7fe1eda639548da8bff778ed0d6f19e4efdb6a31dff3a5',
      SubLive:'d3218f170cad006b7242d1071d08f7234879b9bf5d47c389e6dd6673bef1d5ce'
    });
    const policy = createLivePolicy(root), stores = new Set(), instances = new WeakSet();
    const seen = new WeakSet(), wrappedComponents = new WeakSet();
    let frame = null;
    const active = () => enabled && liveState.phase !== 'unsupported';
    function fail(reason) {
      liveState.phase='unsupported'; liveState.reason=reason;
      root.console.warn('[SuperDock dual live] '+reason+'; reload with supported assets.');
    }
    // Match a callback only inside a fingerprinted component's synchronous setup.
    // Keep the callback's lexical environment and the vendor computed lifecycle.
    const getters = {
      LiveLinkSwitchModal: {
        '()=>a.parents?.filter(e=>!!e.device_online_status).length||1':
          (store, original) => policy.maxSelected(store, original())
      },
      SubLive: {
        '()=>t.GET_FUNCTIONAL_REACHABLE_STATUS(ty.WI.AssistantLive)':
          (store, original) => policy.assistant(store, original()),
        '()=>t.GET_FUNCTIONAL_REACHABLE_STATUS(ty.WI.FpvLive)||t.GET_FUNCTIONAL_REACHABLE_STATUS(ty.WI.LiveLinkSwitch)&&u.value.length>1':
          (store, original) => policy.secondary(store, original(), 'Fpv')
      },
      FpvContainer: {
        '()=>i.GET_FUNCTIONAL_REACHABLE_STATUS(ty.WI.FpvLive)||l.value&&r.value.length>1':
          (store, original) => policy.secondary(store, original(), 'Fpv'),
        '()=>c.value&&u.value?u.value.camera_data:(0,tM.tA)(a.droneCameraList)':
          (store, original) => policy.secondaryCamera(store, original(), 'Fpv')
      }
    };
    function wrapComputed(original, getter, ...args) {
      const owner=frame, handler=owner && typeof getter==='function' &&
        getters[owner.name]?.[Function.prototype.toString.call(getter)];
      if (!handler) return original(getter,...args);
      owner.matches++;
      return original(() => active() && owner.store ? handler(owner.store,getter) : getter(), ...args);
    }
    function wrapComponent(original, options, ...args) {
      const name=options?.name || options?.__name;
      if (!active() || !componentPins[name] || wrappedComponents.has(options))
        return original(options,...args);
      if (typeof options.setup!=='function' ||
          sha256(Function.prototype.toString.call(options.setup))!==componentPins[name]) {
        fail('Component fingerprint mismatch: '+name);
        return original(options,...args);
      }
      const setup=options.setup;
      const adapted={...options, setup(props, context) {
        const setupArgs=[props,context];
        if (!active()) return Reflect.apply(setup,this,setupArgs);
        liveState.setups[name]=(liveState.setups[name]||0)+1;
        const parent=frame, owner={name,store:null,matches:0};
        frame=owner;
        let result;
        try { result=Reflect.apply(setup,this,setupArgs); }
        finally { frame=parent; }
        if(owner.matches!==Object.keys(getters[name]).length || !owner.store) {
          fail('Component setup contract mismatch: '+name);
          return result;
        }
        if(name==='LiveLinkSwitchModal') {
          const vendorName=result.getPayLoadTypeName, confirm=result.confirmSelection;
          result.getPayLoadTypeName=index => policy.context(owner.store).target && active()
            ? policy.cameraName(index,owner.require(11557).e9,owner.require(54765).t,'Unknown camera')
            : vendorName(index);
          result.confirmSelection=(...args)=>{
            const c=policy.context(owner.store), selected=result.selectCameraList.value;
            if(active() && c.target && (!selected.length || selected.length>c.max ||
                new Set(selected).size!==selected.length ||
                selected.some(index=>!c.cameras.some(camera=>camera.camera_index===index)))) return;
            return confirm(...args);
          };
        }
        return result;
      }};
      wrappedComponents.add(adapted);
      liveState.components.push(name);
      return original(adapted,...args);
    }
    function rememberStore(store, id, require) {
      poi.rememberStore(store, id);
      m3m.rememberStore(store, id);
      if(id!=='topo') return store;
      if(!stores.has(store)) {
        stores.add(store);
        const dispose=store.$dispose;
        if(typeof dispose==='function') store.$dispose=function(...args) {
          stores.delete(store);return Reflect.apply(dispose,this,args);
        };
      }
      if(frame) {frame.store=store;frame.require=require;}
      return store;
    }
    function wrapInstance(instance) {
      if(!instance || instances.has(instance) || typeof instance.getLiveChannel!=='function') return instance;
      instances.add(instance);
      const get=instance.getLiveChannel;
      instance.getLiveChannel=function(options,...args) {
        let next=options;
        if(active()) {
          const matches=[...stores].filter(s=>s.selectedDeviceSn?.droneSn===options?.sn &&
            policy.context(s).target);
          if(matches.length===1) {
            const extra=policy.channelOptions(matches[0],options.sn,options.cameraLiveType,
              options.cameraIndex,'DronePayload','Fpv');
            next={...options,...extra};
            if(Object.keys(extra).length) liveState.starts++;
          }
        }
        return Reflect.apply(get,this,[next,...args]);
      };
      return instance;
    }
    function prepare(payload) {
      if((!active() && !poi.enabled && !m3m.enabled) || !Array.isArray(payload) || seen.has(payload)) return;
      seen.add(payload);
      const modules=payload[1]; if(!modules) return;
      for(const [id,pin] of Object.entries(modulePins)) {
        if(!active() && id!=='79946' && !(m3m.enabled && id==='8756')) continue;
        if(!Object.prototype.hasOwnProperty.call(modules,id)) continue;
        if(typeof modules[id]!=='function' || sha256(Function.prototype.toString.call(modules[id]))!==pin) {
          fail('Module fingerprint mismatch: '+id);
          if(id==='79946'||id==='8756')m3m.fail('Shared module fingerprint mismatch: '+id);
          if(id==='79946') poi.fail('Store module fingerprint mismatch');
          return;
        }
      }
      for(const id of [8756,79946,88418]) {
        if(!active() && id!==79946 && !(m3m.enabled && id===8756)) continue;
        const factory=modules[id]; if(!factory) continue;
        modules[id]=function(module,exports,require) {
          const vendor={};factory.call(this,module,vendor,require);
          const replacements={};
          if(id===8756) {
            m3m.setVue(vendor);
            replacements.pM=(...args)=>m3m.wrapComponent((...items)=>wrapComponent(vendor.pM,...items),...args);
            replacements.EW=(...args)=>wrapComputed(vendor.EW,...args);
          } else if(id===79946) {
            replacements.nY=(...args)=>{
              const use=vendor.nY(...m3m.storeDefinition(args)), name=typeof args[0]==='string'?args[0]:args[0]?.id;
              if(name==='live')m3m.rememberDefinition(use,name);
              if(name!=='topo' && name!=='command') return use;
              const wrapped=new Proxy(use,{apply(target,self,args) {
                return rememberStore(Reflect.apply(target,self,args),name,require);
              }});
              m3m.rememberDefinition(wrapped,name);
              return wrapped;
            };
          } else {
            const Manager=vendor.A;
            class LiveManager extends Manager {
              static getInstance(...args) {
                return wrapInstance(Reflect.apply(Manager.getInstance,Manager,args));
              }
            }
            replacements.A=LiveManager;
          }
          const descriptors=Object.getOwnPropertyDescriptors(vendor);
          for(const [key,value] of Object.entries(replacements))
            descriptors[key]={enumerable:true,configurable:false,get:()=>value};
          Object.defineProperties(exports,descriptors);
          if(active()) liveState.phase='active';
        };
        liveState.modules.push(id);
      }
    }
    return {prepare, status:()=>({...liveState,modules:[...liveState.modules],
      components:[...liveState.components],setups:{...liveState.setups}}), fail};
  }

  // Prepare over the existing authenticated MQTT channel, then one official HTTP enter.
  function installPoiHandoff() {
    const queueName = 'webpackJsonp_project-app', moduleId = '72458';
    const pin = 'b4bb12e0016ddee58b66abd28757bc1576acb199fee140bc584b254b2e8533fb';
    const endpoint = '/atc/api/v1/flight-tasks/poi-enter', method='superdock_poi_handoff';
    const info = {version:2,phase:'waiting', attempts:0, reason:null};
    const stores={topo:new Set(),command:new Set()};
    let active = null, running = null, seq=100000000;
    const cancel = () => { if (active) active.controller.abort(); };
    const runtime={enabled:new URL(root.location.href).searchParams.get('superdock_poi')==='on',
      fail(reason){info.phase='unsupported';info.reason=reason;cancel();},
      rememberStore(store,id){
        if(!stores[id] || stores[id].has(store))return;
        stores[id].add(store);
        const dispose=store.$dispose;
        if(typeof dispose==='function')store.$dispose=function(...args){stores[id].delete(store);return Reflect.apply(dispose,this,args);};
      }};
    root.SuperDockPoiHandoff = Object.freeze({status:()=>({...info}), cancel});
    if (!runtime.enabled) {info.phase='disabled';return runtime;}
    function matches(config) {
      try {
        const url=new URL(config.url,new URL(config.baseURL||'/',root.location.href));
        return String(config.method).toLowerCase()==='post' && url.origin===root.location.origin &&
          (url.pathname===endpoint || url.pathname==='/gateway'+endpoint);
      } catch (_) { return false; }
    }
    function context(body) {
      const found=[...stores.topo].filter(s=>s.selectedDeviceSn?.gatewaySn===body.device_sn);
      if(found.length!==1)return null;
      const store=found[0],sn={...store.selectedDeviceSn},topo=store.selectedDeviceTopo;
      const gateway=(topo?.parents||store.parents||[]).find(x=>x.device_sn===sn.gatewaySn);
      const host=topo?.host||store.host;
      if(!targets.some(t=>t.gateway===gateway?.device_model?.key && t.drone===host?.device_model?.key))return null;
      const channels=[...stores.command].map(s=>s.realtimeChannelMap?.[sn.gatewaySn]).filter(Boolean);
      if(channels.length!==1 || typeof channels[0].sendMessage!=='function')throw new Error('POI preparation requires the current MQTT control channel');
      return {store,gateway:sn.gatewaySn,drone:sn.droneSn,channel:channels[0],
        selected:()=>store.selectedDeviceSn?.gatewaySn===sn.gatewaySn && store.selectedDeviceSn?.droneSn===sn.droneSn,
        current:()=>store.selectedDeviceSn?.gatewaySn===sn.gatewaySn && store.selectedDeviceSn?.droneSn===sn.droneSn &&
          [...stores.command].some(s=>s.realtimeChannelMap?.[sn.gatewaySn]===channels[0])};
    }
    function runningControls(ctx,client,request,uuid) {
      if(typeof uuid!=='string' || !uuid)return;
      running?.remove();
      const box=root.document.createElement('div'),label=root.document.createElement('div'),button=root.document.createElement('button');
      box.className='superdock-poi-controls';box.setAttribute('role','status');
      box.style.cssText='position:fixed;right:16px;top:150px;z-index:2200;background:#20242c;color:white;padding:12px;border:1px solid #596174;border-radius:6px;font-size:13px';
      label.textContent='环绕运行中，手动控制已释放';
      button.type='button';button.textContent='结束环绕';
      button.style.cssText='margin-top:8px;padding:6px 14px;cursor:pointer';
      box.appendChild(label);box.appendChild(button);root.document.body.appendChild(box);
      const href=root.location.href;
      const view={remove(){root.clearTimeout(timer);box.remove();if(running===view)running=null;}};
      let timer;running=view;
      const selected=()=>running===view && ctx.selected() && root.location.href===href;
      const check=()=>{if(!selected()){view.remove();return;}timer=root.setTimeout(check,2000);};
      timer=root.setTimeout(check,2000);
      button.addEventListener('click',async()=>{
        if(button.disabled || !selected())return;
        button.disabled=true;label.textContent='正在结束环绕…';
        try {
          // Bind stop to the task returned by this successful enter. A later POI
          // from another operator must not be stopped by an obsolete button.
          const current=await client.request({method:'get',url:'/atc/api/v1/flight-tasks/poi-task',
            baseURL:request.baseURL,params:{device_sn:ctx.gateway},timeout:8000});
          if(!selected()){view.remove();return;}
          if(current?.data?.code!==0)throw new Error('状态读取失败');
          if(!current.data.data){view.remove();info.phase='idle';return;}
          if(current.data.data.uuid!==uuid){view.remove();return;}
          const response=await client.request({method:'delete',url:'/atc/api/v1/flight-tasks/poi-exit',
            baseURL:request.baseURL,data:{device_sn:ctx.gateway},timeout:8000});
          if(response?.data?.code!==0)throw new Error('结束失败');
          view.remove();info.phase='idle';
        }catch(_){if(selected()){label.textContent='暂未确认结束，请重试';button.disabled=false;}}
      });
    }
    function install(client) {
      if (!client?.interceptors?.request?.use || typeof client.defaults?.adapter!=='function') {
        runtime.fail('HTTP adapter mismatch');return;
      }
      client.interceptors.request.use(config=>{
        if (!matches(config)) return config;
        const adapter=config.adapter||client.defaults.adapter;
        if(typeof adapter!=='function') return config;
        config.adapter=async request=>{
          const panel=root.document?.querySelector('.poi-point-content-wrapper');
          if(!panel || !panel.isConnected || info.phase==='unsupported')return adapter(request);
          const body=typeof request.data==='string'?JSON.parse(request.data):request.data;
          const ctx=context(body);
          if(!ctx)return adapter(request); // Other device models keep their original behavior.
          if(active)throw new Error('A POI handoff is already in progress');
          const point=body.poi_center_point;
          if(!point || !['latitude','longitude','height'].every(k=>Number.isFinite(point[k])) || !body.payload_index)
            throw new Error('Invalid POI preparation target');
          let release;
          const operation={controller:new root.AbortController(),panel,channel:ctx.channel,
            id:root.crypto.randomUUID(),done:new Promise(r=>release=r),formal:false};
          active=operation;info.phase='preparing';info.attempts=0;info.reason=null;
          const originalSignal=request.signal, originalHref=root.location.href, deadline=Date.now()+20000;
          const target=()=>{const p=panel.__vue__?.$props;return p?JSON.stringify([p.gatewaySn,p.droneSn,p.poiPoint?.latitude,p.poiPoint?.longitude,p.poiPoint?.height]):null;};
          const originalTarget=target();
          const aborted=()=>operation.controller.signal.aborted || originalSignal?.aborted || !ctx.current() ||
            !panel.isConnected || root.location.href!==originalHref || target()!==originalTarget;
          const onAbort=()=>operation.controller.abort();
          originalSignal?.addEventListener('abort',onAbort,{once:true});
          const observer=new root.MutationObserver(()=>{if(!panel.isConnected)onAbort();});
          observer.observe(root.document.body,{childList:true,subtree:true});
          const cancelled=()=>{request.ignoreGlobalErrorHandler=true;const e=new Error('POI preparation cancelled');e.config=request;e.__CANCEL__=true;return e;};
          const banner=root.document.createElement('div');banner.className='superdock-poi-handoff';
          banner.setAttribute('role','status');banner.style.cssText='padding:8px 0;color:#c7d8ff;font-size:12px';
          banner.textContent='正在释放手动控制，准备环绕…';panel.appendChild(banner);
          const onCancelClick=e=>{
            const first=panel.querySelector('.poi-content-buttons')?.firstElementChild;
            if(first && (first===e.target || first.contains(e.target)))onAbort();
          };
          panel.addEventListener('click',onCancelClick,true);
          // A native heartbeat may stop during release. Defer this channel's automatic
          // teardown while its real MQTT replies are needed; do not fake heartbeat ACKs.
          const restore=[];
          const message=action=>({method,seq:++seq,data:{protocol:1,action,operation_id:operation.id,
            timestamp:Date.now(),gateway_sn:ctx.gateway,drone_sn:ctx.drone,
            ...(action==='begin'?{target:{...point,payload_index:body.payload_index}}:{})}});
          function rpc(action) {
            return new Promise((resolve,reject)=>{
              let done=false;
              const finish=(error,value)=>{if(done)return;done=true;root.clearTimeout(timer);operation.controller.signal.removeEventListener('abort',abort);error?reject(error):resolve(value);};
              const abort=()=>finish(cancelled());
              const timer=root.setTimeout(()=>finish(new Error('POI preparation status timeout')),2500);
              operation.controller.signal.addEventListener('abort',abort,{once:true});
              try {ctx.channel.sendMessage(message(action),(raw)=>{
                const data=raw?.data?.protocol===1?raw.data:raw;
                if(data?.protocol!==1 || data.operation_id!==operation.id || data.result!==0)
                  finish(new Error('POI preparation rejected: '+(data?.reason||data?.result||'unsupported response')));
                else finish(null,data);
              });}catch(e){finish(e);}
            });
          }
          try {
            for(const name of ['destroy','leaveRealtimeChannel']) {
              const original=ctx.channel[name];if(typeof original!=='function')continue;
              const wrapped=async function(...args){await operation.done;return Reflect.apply(original,this,args);};
              ctx.channel[name]=wrapped;
              restore.push(()=>{if(ctx.channel[name]===wrapped)ctx.channel[name]=original;});
            }
            if(aborted())throw cancelled();
            let prepared=await rpc('begin');
            while(prepared.phase!=='ready') {
              if(aborted())throw cancelled();
              if(Date.now()>=deadline)throw new Error('POI preparation deadline');
              if(!['handoff','ready'].includes(prepared.phase))throw new Error('POI preparation state changed');
              await new Promise(r=>root.setTimeout(r,300));
              if(aborted())throw cancelled();
              prepared=await rpc('status');
            }
            if(aborted())throw cancelled();
            if(Date.now()>=deadline)throw new Error('POI preparation deadline');
            operation.formal=true;info.phase='requesting';info.attempts=1;
            const response=await adapter({...request,signal:operation.controller.signal});
            let result=response.data;if(typeof result==='string'){try{result=JSON.parse(result);}catch(_){}}
            info.phase=response.status===200 && result?.code===0?'complete':'failed';
            if(info.phase==='complete'){
              try{runningControls(ctx,client,request,result.data?.uuid);}
              catch(_){info.reason='POI exit control unavailable';}
            }
            return response; // Every PaaS result, including 212014, is single-shot.
          }catch(error){
            info.phase=aborted()?'cancelled':'failed';info.reason=aborted()?'cancelled':error.message;
            if(aborted())throw cancelled();throw error;
          }finally{
            if(!operation.formal){try{ctx.channel.sendMessage(message('cancel'),()=>{});}catch(_){}}
            observer.disconnect();originalSignal?.removeEventListener('abort',onAbort);
            panel.removeEventListener('click',onCancelClick,true);banner.remove();
            restore.forEach(fn=>fn());release();if(active===operation)active=null;
          }
        };
        return config;
      });
      info.phase='installed';
    }
    const prepared=new WeakSet(),attached=new WeakSet();
    function prepare(payload) {
      const modules=payload?.[1];
      if(!modules || prepared.has(modules) || typeof modules[moduleId]!=='function')return;
      prepared.add(modules);
      const original=modules[moduleId];
      if(sha256(Function.prototype.toString.call(original))!==pin) {
        info.phase='unsupported';info.reason='HTTP module fingerprint mismatch';return;
      }
      modules[moduleId]=function(module,exports,require) {
        original.call(this,module,exports,require);install(exports.ZP);
      };
      info.phase='prepared';
    }
    function attach(queue) {
      if(!Array.isArray(queue)||attached.has(queue))return;
      attached.add(queue);
      if(queue.push!==Array.prototype.push){info.phase='unsupported';info.reason='late installation';return;}
      queue.forEach(prepare);let downstream=queue.push;
      Object.defineProperty(queue,'push',{configurable:true,get(){const current=downstream;return function(...items){items.forEach(prepare);return Reflect.apply(current,this,items);};},set(fn){downstream=fn;}});
    }
    const descriptor=Object.getOwnPropertyDescriptor(root,queueName);
    if(descriptor && !descriptor.configurable){info.phase='unsupported';info.reason='queue not configurable';return runtime;}
    let queue=root[queueName]||[];
    Object.defineProperty(root,queueName,{configurable:true,get:()=>queue,set(value){queue=value;attach(value);}});
    attach(queue);
    return runtime;
  }
  const poi=installPoiHandoff();

  const m3m=createM3MRuntime();
  const live=createLiveRuntime();
  const prepared=new WeakSet(), attached=new WeakSet();
  function decline(reason) {
    state.phase='unsupported'; state.reason=reason;
    live.fail(reason);
    root.console.warn('[SuperDock compatibility] '+reason+'; vendor behavior retained.');
  }
  function prepare(payload) {
    if (!Array.isArray(payload) || prepared.has(payload)) return;
    m3m.prepare(payload);
    live.prepare(payload);
    const modules=payload[1];
    if (!modules || !targets.some(t=>Object.prototype.hasOwnProperty.call(modules,t.module))) return;
    prepared.add(payload);
    if(state.phase==='unsupported') return;
    for (const [id,hash] of Object.entries(pins)) {
      if(typeof modules[id]!=='function' || sha256(Function.prototype.toString.call(modules[id]))!==hash) {
        decline('SDK module fingerprint mismatch: '+id); return;
      }
    }
    // One wrapper per SDK module; each instance is matched against every target of that module.
    // profile: rules imported when the vendor table lacks them (minus `exclude`); remove: vendor rules dropped.
    const instanceTargets=[
      {id:58589, key:'T', gateway:'3-88104-0', type:'airport', mode:'dock', drone:'0-99-0', profile:rcM4ECapabilities},
      {id:73152, key:'E', gateway:'3-88105-0', type:'airport', mode:'dock', drone:'0-103-0', profile:m400FpvCapabilities},
      {id:73152, key:'E', gateway:'3-88106-0', type:'airport', mode:'dock', drone:'0-103-0', profile:m400FpvCapabilities},
      {id:73152, key:'E', gateway:'3-3-0', type:'airport', mode:'dock', drone:'0-103-0', profile:rcM400Capabilities,
       exclude:['MultiGatewayCtl','MultiGatewaySwitch']},
      {id:73152, key:'E', gateway:'2-174-0', type:'rc', mode:'rc', drone:'0-103-0', profile:{}, remove:['MultiGatewayCtl']}
    ];
    const byModule=new Map();
    for(const target of instanceTargets) {
      if(!byModule.has(target.id)) byModule.set(target.id,[]);
      byModule.get(target.id).push(target);
    }
    for (const [id,list] of byModule) {
      const key=list[0].key, original=modules[id];
      modules[id]=function(module,exports,require) {
        const vendorExports={};
        original.call(this,module,vendorExports,require);
        const VendorDevice=vendorExports[key];
        class SuperDockDevice extends VendorDevice {
          constructor(params) {
            super(params); state.constructed++;
            const target=list.find(t=>params?.gatewayInfo?.modelKey===t.gateway && params?.gatewayInfo?.type===t.type &&
              params?.droneInfo?.modelKey===t.drone && params?.runtimeOptions?.connectModel===t.mode);
            if(!target) return;
            state.matched++;
            const exclude=target.exclude||[], remove=target.remove||[];
            const next={...this.capabilities};
            let changed=false;
            for(const [feature, rule] of Object.entries(target.profile||{})) {
              if(exclude.includes(feature)) continue;
              if(this.getFeatureStatus(feature)==='withoutCapability' && next[feature]==null) {
                next[feature]=JSON.parse(JSON.stringify(rule)); changed=true;
              }
            }
            for(const feature of remove) {
              if(next[feature]!=null) { delete next[feature]; changed=true; }
            }
            if(!changed) return;
            this.capabilities=next;
            state.patched++;
          }
        }
        const descriptors=Object.getOwnPropertyDescriptors(vendorExports);
        descriptors[key]={enumerable:true,configurable:false,get:()=>SuperDockDevice};
        Object.defineProperties(exports,descriptors);
        state.phase='active';
      };
    }
    state.phase='prepared';
  }
  function attach(queue) {
    if(!Array.isArray(queue) || attached.has(queue)) return;
    attached.add(queue);
    // Cached modules cannot be safely amended after the Webpack runtime starts.
    if(queue.push!==Array.prototype.push) {decline('Adapter loaded after cockpit runtime; reload with adapter first');return;}
    queue.forEach(prepare);
    let downstream=queue.push;
    // Snapshot the downstream function on GET. Webpack binds the old push before
    // assigning its new callback; this avoids recursive parent-callback loops.
    Object.defineProperty(queue,'push',{configurable:true,get(){
      const current=downstream;
      return function(...items){items.forEach(prepare);return Reflect.apply(current,this,items);};
    },set(fn){downstream=fn;}});
  }
  const descriptor=Object.getOwnPropertyDescriptor(root,QUEUE);
  if(descriptor && !descriptor.configurable) {decline('Cockpit queue is not configurable');return;}
  let queue=root[QUEUE]||[];
  Object.defineProperty(root,QUEUE,{configurable:true,enumerable:true,get:()=>queue,set(value){queue=value;attach(value);}});
  attach(queue);
})(window);
