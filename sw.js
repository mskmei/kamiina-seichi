// Offline cache for the guide. Version, shell file list and storage namespace are filled in by scripts/build_site.py.
// Design: references/pwa.md (anime-seichi-guide skill). Every image name carries its content hash, so one URL is always the same bytes.
//   sg:<ns>:shell:<ver>  code, data.json, packs.json, thumbnails, covers (+ every image when packs.mode is "all")
//   sg:<ns>:r<id>        one region's screenshots + maps, downloaded by the page on request; "__pack__" = {ver, done}
//   sg:<ns>:rt           images seen online from regions that are not downloaded (FIFO, RT_MAX entries)
// Region caches keep their own version: they only switch to a new file list once every new file is present
// (atomic; see finalize), so a half-finished update never deletes the old files.
const VERSION = "f1260fa860";
const NS = "kamiina-seichi";
const SHELL_FILES = ["./", "index.html", "app.css", "app.js", "grade.js", "data.json", "packs.json", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "cover/r1.0421c599.webp", "cover/r2.7173ee7e.webp", "cover/r3.53b62695.webp", "cover/r4.f468c4a5.webp", "cover/r5.3fe6bf4f.webp", "cover/r6.cd100163.webp", "cover/r7.68382588.webp", "cover/r8.dfac8e7c.webp", "cover/r9.ddc5a976.webp", "thumb/1.1.85eba1cc.webp", "thumb/1.10.070c81bb.webp", "thumb/1.11.2ea48895.webp", "thumb/1.12.235c0547.webp", "thumb/1.13.160c7b71.webp", "thumb/1.14.7c5d4a88.webp", "thumb/1.15.c93ba3a0.webp", "thumb/1.16.ce62a414.webp", "thumb/1.2.b2d83e27.webp", "thumb/1.3.209d1732.webp", "thumb/1.4.69c4f6c8.webp", "thumb/1.5.28bba4ea.webp", "thumb/1.6.41282924.webp", "thumb/1.7.e2aecb52.webp", "thumb/1.8.33a7cd8a.webp", "thumb/1.9.b97519bc.webp", "thumb/2.1.adb68e27.webp", "thumb/2.10.af401d8a.webp", "thumb/2.2.8059a70f.webp", "thumb/2.3.d3bcf639.webp", "thumb/2.4.789e6dfe.webp", "thumb/2.5.96bae298.webp", "thumb/2.6.8a04e0f8.webp", "thumb/2.7.6b3abd6d.webp", "thumb/2.8.ae48d3a1.webp", "thumb/2.9.7c6ae0f0.webp", "thumb/3.1.14d48d7c.webp", "thumb/3.10.1ef6fbb0.webp", "thumb/3.11.ecac1156.webp", "thumb/3.12.00f1fb71.webp", "thumb/3.13.42b56afc.webp", "thumb/3.14.96189edb.webp", "thumb/3.15.a6586f69.webp", "thumb/3.16.3402231b.webp", "thumb/3.17.aaba991d.webp", "thumb/3.2.6a82fee4.webp", "thumb/3.3.c43237e5.webp", "thumb/3.4.9e25bc98.webp", "thumb/3.5.40401788.webp", "thumb/3.6.4abe5357.webp", "thumb/3.7.9e5bd54f.webp", "thumb/3.8.12465b68.webp", "thumb/3.9.214a69c3.webp", "thumb/4.1.34de8b2a.webp", "thumb/4.10.ad1a6967.webp", "thumb/4.2.c1b5786c.webp", "thumb/4.3.7e5e3c6b.webp", "thumb/4.4.4c8f5da2.webp", "thumb/4.5.e94a8e98.webp", "thumb/4.6.5d636b1f.webp", "thumb/4.7.c23a84ec.webp", "thumb/4.8.adf32c69.webp", "thumb/4.9.8646ffab.webp", "thumb/5.1.4f238171.webp", "thumb/5.2.ac13297d.webp", "thumb/5.3.ff841193.webp", "thumb/5.4.02b3b907.webp", "thumb/5.5.b33a8579.webp", "thumb/5.6.26824492.webp", "thumb/5.7.d87ceb9f.webp", "thumb/5.8.a4f26c99.webp", "thumb/5.9.427c98d4.webp", "thumb/6.1.dcc39512.webp", "thumb/6.10.6c608c8e.webp", "thumb/6.11.d42aca36.webp", "thumb/6.12.49435f43.webp", "thumb/6.13.780ca13b.webp", "thumb/6.14.a7c7d473.webp", "thumb/6.2.b4946db9.webp", "thumb/6.3.ffc8ff46.webp", "thumb/6.4.2d05196b.webp", "thumb/6.5.9ddc1db0.webp", "thumb/6.6.2ec2541a.webp", "thumb/6.7.aa44fade.webp", "thumb/6.8.71e9a980.webp", "thumb/6.9.cb73dcea.webp", "thumb/7.1.ad6bb7c9.webp", "thumb/7.2.e2877aa0.webp", "thumb/7.3.ec5ab280.webp", "thumb/7.4.bbffe0b6.webp", "thumb/7.5.026f2b83.webp", "thumb/7.6.0c18d1fe.webp", "thumb/7.7.2a1c9716.webp", "thumb/7.8.6766c467.webp", "thumb/7.9.b9aa7d28.webp", "thumb/8.1.b56cf9a4.webp", "thumb/8.2.33a76d21.webp", "thumb/8.3.c89a665a.webp", "thumb/8.4.6ec5a29e.webp", "thumb/8.5.7874e24c.webp", "thumb/8.6.3be99d85.webp", "thumb/8.7.655780d2.webp", "thumb/9.1.38627638.webp", "thumb/9.10.5ad6b5a5.webp", "thumb/9.11.81f79dc2.webp", "thumb/9.12.8a7c1e95.webp", "thumb/9.13.8d358258.webp", "thumb/9.14.13dd934c.webp", "thumb/9.15.0516cf56.webp", "thumb/9.16.60e87526.webp", "thumb/9.17.c854f4e4.webp", "thumb/9.2.a149b78b.webp", "thumb/9.3.39029642.webp", "thumb/9.4.7a42701d.webp", "thumb/9.5.3e6c4c14.webp", "thumb/9.6.ae37a967.webp", "thumb/9.7.e49f4cc4.webp", "thumb/9.8.2fa4c789.webp", "thumb/9.9.e615e35b.webp", "img/1.1-1.435ce59a.webp", "img/1.1-2.74f9a266.webp", "img/1.1-3.7ece669b.webp", "img/1.1-4.df3ebd98.webp", "img/1.1-5.60507e86.webp", "img/1.1-6.2f32c055.webp", "img/1.1-7.483723b4.webp", "img/1.1-8.5da8a06e.webp", "img/1.10-1.eeaba721.webp", "img/1.10-2.3c588fed.webp", "img/1.10-3.2c99ae0a.webp", "img/1.10-4.2f3940a3.webp", "img/1.10-5.caa27b48.webp", "img/1.10-6.12bc0ba3.webp", "img/1.11-1.e73fcebb.webp", "img/1.11-2.771aa62b.webp", "img/1.11-3.68a15a2b.webp", "img/1.11-4.8f809750.webp", "img/1.11-5.75433b95.webp", "img/1.12-1.b6b149d2.webp", "img/1.13-1.d754c4e5.webp", "img/1.13-2.7c816e1e.webp", "img/1.14-1.5bf008d2.webp", "img/1.15-1.06234c6f.webp", "img/1.15-2.e052c8cb.webp", "img/1.15-3.64c761c5.webp", "img/1.15-4.628d195d.webp", "img/1.15-5.46c197b9.webp", "img/1.15-6.4cdf21e1.webp", "img/1.15-7.5885e1cb.webp", "img/1.15-8.09cbc535.webp", "img/1.16-1.0703acdd.webp", "img/1.16-2.a35640f4.webp", "img/1.2-1.7234f7c0.webp", "img/1.3-1.84edd047.webp", "img/1.3-2.95e3edc4.webp", "img/1.3-3.328dac23.webp", "img/1.3-4.320dc057.webp", "img/1.3-5.88a68c0b.webp", "img/1.3-6.77654a51.webp", "img/1.3-7.1679fb9e.webp", "img/1.3-8.1f94b544.webp", "img/1.4-1.808cd715.webp", "img/1.4-2.17ea60fb.webp", "img/1.4-3.65f408be.webp", "img/1.4-4.fedc06fe.webp", "img/1.5-1.6463b69c.webp", "img/1.5-2.618a76c0.webp", "img/1.5-3.543db2f2.webp", "img/1.5-4.22b511d1.webp", "img/1.5-5.7eecb836.webp", "img/1.6-1.5607215c.webp", "img/1.6-2.1c5471ce.webp", "img/1.6-3.c6cdb078.webp", "img/1.7-1.6b355d4e.webp", "img/1.7-2.bcbdc7c6.webp", "img/1.7-3.45c8c11a.webp", "img/1.7-4.c24217bb.webp", "img/1.8-1.b683b7b5.webp", "img/1.8-2.097d73f0.webp", "img/1.8-3.a032d0e7.webp", "img/1.8-4.a5bbaf7d.webp", "img/1.9-1.9eb6e896.webp", "img/1.9-2.216575bb.webp", "img/2.1-1.50663055.webp", "img/2.1-2.3ab4d2d8.webp", "img/2.1-3.df22b030.webp", "img/2.1-4.c65f3caa.webp", "img/2.10-1.59a4801c.webp", "img/2.10-2.462c3f29.webp", "img/2.2-1.ff6640e6.webp", "img/2.2-2.54aa6988.webp", "img/2.2-3.72a65ab6.webp", "img/2.3-1.aae7b66b.webp", "img/2.4-1.7e5620d2.webp", "img/2.4-2.0f96a6bb.webp", "img/2.4-3.a59d9ccf.webp", "img/2.4-4.8e12914e.webp", "img/2.5-1.4198d0fc.webp", "img/2.5-2.93499020.webp", "img/2.5-3.0dc65a30.webp", "img/2.5-4.1dd7c001.webp", "img/2.5-5.857b891e.webp", "img/2.5-6.17e1edfb.webp", "img/2.6-1.4bfa932e.webp", "img/2.6-2.3b29089d.webp", "img/2.6-3.209e7e7a.webp", "img/2.6-4.0f339389.webp", "img/2.7-1.92a3b441.webp", "img/2.7-2.adab6cf9.webp", "img/2.7-3.a99d9a02.webp", "img/2.7-4.fa9056c2.webp", "img/2.8-1.1f31735a.webp", "img/2.8-2.b84bbe11.webp", "img/2.9-1.903a8fa2.webp", "img/2.9-2.4491c4de.webp", "img/2.9-3.bcadc663.webp", "img/2.9-4.d69f7731.webp", "img/3.1-1.890a5a52.webp", "img/3.1-2.8510f5ff.webp", "img/3.1-3.d4423bd4.webp", "img/3.1-4.7247feab.webp", "img/3.1-5.7a4372cc.webp", "img/3.1-6.b3a2e96b.webp", "img/3.10-1.ef6bf9c8.webp", "img/3.10-2.fb1e58bb.webp", "img/3.10-3.b28616e0.webp", "img/3.10-4.c001ab57.webp", "img/3.11-1.8da9dc0f.webp", "img/3.11-2.cbe10643.webp", "img/3.12-1.d50eac2f.webp", "img/3.13-1.4bd0f8e3.webp", "img/3.13-2.b50eea80.webp", "img/3.13-3.2668a063.webp", "img/3.14-1.141d79c8.webp", "img/3.14-2.ac28498c.webp", "img/3.14-3.b1b0f0fa.webp", "img/3.14-4.1dbeaca9.webp", "img/3.14-5.48a20655.webp", "img/3.14-6.6aad110d.webp", "img/3.14-7.b444e4b0.webp", "img/3.15-1.beea5029.webp", "img/3.15-2.d27e58e7.webp", "img/3.15-3.c538247c.webp", "img/3.16-1.191cdb96.webp", "img/3.16-2.812e7c7c.webp", "img/3.16-3.dcccd75a.webp", "img/3.16-4.7426d02c.webp", "img/3.17-1.ad5b922f.webp", "img/3.17-2.4ca6a432.webp", "img/3.2-1.c87d831d.webp", "img/3.3-1.dd276eaf.webp", "img/3.3-2.3fc85700.webp", "img/3.4-1.f5511d33.webp", "img/3.5-1.ae4eeebd.webp", "img/3.6-1.fbb2c9f2.webp", "img/3.7-1.e97011ed.webp", "img/3.7-2.686f1406.webp", "img/3.7-3.be61610e.webp", "img/3.7-4.b8e33736.webp", "img/3.8-1.fb3225d5.webp", "img/3.8-2.1a970203.webp", "img/3.8-3.f0c5c304.webp", "img/3.8-4.70c536b2.webp", "img/3.8-5.bfca6d98.webp", "img/3.9-1.8ddcf9f3.webp", "img/3.9-2.6d25d748.webp", "img/3.9-3.393ab796.webp", "img/4.1-1.2e786422.webp", "img/4.1-2.96c4c617.webp", "img/4.10-1.4bca92d8.webp", "img/4.10-2.f6a370ad.webp", "img/4.10-3.515130ef.webp", "img/4.2-1.eabaccb9.webp", "img/4.3-1.8566de8b.webp", "img/4.3-2.a5ecfedc.webp", "img/4.4-1.25d83ce9.webp", "img/4.4-2.d83cb574.webp", "img/4.5-1.f42e0af6.webp", "img/4.5-2.fd52f1c5.webp", "img/4.6-1.f8c631d1.webp", "img/4.7-1.a455ff2e.webp", "img/4.7-2.329d42ca.webp", "img/4.7-3.50c036a0.webp", "img/4.8-1.3ea74557.webp", "img/4.8-2.d46f62fb.webp", "img/4.9-1.982a7ab0.webp", "img/5.1-1.9140661d.webp", "img/5.1-2.ae2aad6d.webp", "img/5.1-3.fb081f0b.webp", "img/5.1-4.e24cda3e.webp", "img/5.1-5.3291510f.webp", "img/5.1-6.5f928c93.webp", "img/5.2-1.6d90f064.webp", "img/5.3-1.d0edf727.webp", "img/5.4-1.abf3a556.webp", "img/5.5-1.19c6255d.webp", "img/5.6-1.8331f6e6.webp", "img/5.7-1.e3174237.webp", "img/5.8-1.102ea60c.webp", "img/5.9-1.72c09dd7.webp", "img/6.1-1.0d950d8e.webp", "img/6.10-1.21df36b9.webp", "img/6.10-2.b3b43b6e.webp", "img/6.11-1.f0c4c92a.webp", "img/6.11-2.9b543578.webp", "img/6.12-1.9a330bc1.webp", "img/6.12-2.d401232b.webp", "img/6.12-3.19d202fd.webp", "img/6.13-1.91fe7b0a.webp", "img/6.13-2.e368aa61.webp", "img/6.13-3.95417172.webp", "img/6.13-4.4640fbae.webp", "img/6.14-1.ff623b8c.webp", "img/6.14-2.6884826e.webp", "img/6.14-3.0936e017.webp", "img/6.2-1.4b26f49d.webp", "img/6.2-10.69cb3052.webp", "img/6.2-11.44f10281.webp", "img/6.2-12.f8246343.webp", "img/6.2-13.464fbaec.webp", "img/6.2-14.9cab55c4.webp", "img/6.2-15.8c49a663.webp", "img/6.2-2.6f076511.webp", "img/6.2-3.f3b9694f.webp", "img/6.2-4.5143eac9.webp", "img/6.2-5.3f33d99a.webp", "img/6.2-6.a50c1233.webp", "img/6.2-7.ebbca62a.webp", "img/6.2-8.41364884.webp", "img/6.2-9.d074860d.webp", "img/6.3-1.a1375ca6.webp", "img/6.4-1.f73901a4.webp", "img/6.4-10.bd2d47a7.webp", "img/6.4-11.54ae129f.webp", "img/6.4-2.057e117f.webp", "img/6.4-3.2dafa80e.webp", "img/6.4-4.c696ac87.webp", "img/6.4-5.5894cdce.webp", "img/6.4-6.07b2d818.webp", "img/6.4-7.0a6d80cd.webp", "img/6.4-8.808d9432.webp", "img/6.4-9.087976bc.webp", "img/6.5-1.eb7412a9.webp", "img/6.6-1.d43e22ee.webp", "img/6.7-1.8cfad979.webp", "img/6.8-1.fe7b6d2d.webp", "img/6.9-1.bf074d96.webp", "img/6.9-2.6c3dc656.webp", "img/6.9-3.5b047f2e.webp", "img/6.9-4.87ff323c.webp", "img/6.9-5.0f0200d8.webp", "img/7.1-1.73176be9.webp", "img/7.1-2.f92d0842.webp", "img/7.2-1.cc9b2ffd.webp", "img/7.3-1.5747026e.webp", "img/7.3-2.a52ae553.webp", "img/7.3-3.448c9523.webp", "img/7.3-4.75f97094.webp", "img/7.4-1.dbfcd44c.webp", "img/7.4-2.e464fbd0.webp", "img/7.4-3.154fcadb.webp", "img/7.5-1.29955817.webp", "img/7.5-2.04ac3d50.webp", "img/7.5-3.c178b835.webp", "img/7.5-4.87a26eef.webp", "img/7.6-1.4865dc81.webp", "img/7.7-1.b71794d0.webp", "img/7.7-2.5e14d0fe.webp", "img/7.7-3.5be4a786.webp", "img/7.7-4.ae427d5d.webp", "img/7.7-5.ed3d1e9c.webp", "img/7.7-6.ea2fa4c1.webp", "img/7.7-7.50ae2c89.webp", "img/7.7-8.6a641161.webp", "img/7.8-1.c2a25ae7.webp", "img/7.8-2.ecac9504.webp", "img/7.8-3.a870888f.webp", "img/7.8-4.336d5089.webp", "img/7.8-5.20c210c8.webp", "img/7.8-6.8ae2d12d.webp", "img/7.8-7.d7efd7f0.webp", "img/7.9-1.c1eefa31.webp", "img/7.9-2.59a428b5.webp", "img/8.1-1.9ab1009c.webp", "img/8.1-2.e2cb3908.webp", "img/8.1-3.4fa78264.webp", "img/8.2-1.3d162e84.webp", "img/8.2-2.771a5f3e.webp", "img/8.3-1.45bf8bf2.webp", "img/8.4-1.508c5793.webp", "img/8.4-2.f37d6ed9.webp", "img/8.4-3.5eca8fae.webp", "img/8.5-1.678f073c.webp", "img/8.5-2.d6eab241.webp", "img/8.5-3.6b70fbd1.webp", "img/8.5-4.7a7f81be.webp", "img/8.6-1.ac68fc4e.webp", "img/8.6-2.d814b4a8.webp", "img/8.7-1.45c31edb.webp", "img/8.7-2.de9e7eb1.webp", "img/9.1-1.fd8f26d8.webp", "img/9.1-2.bb136c0b.webp", "img/9.1-3.0c4439d5.webp", "img/9.1-4.cb2d85d9.webp", "img/9.10-1.4738d119.webp", "img/9.11-1.ae5aed27.webp", "img/9.12-1.ec79cd3b.webp", "img/9.13-1.91b41eb3.webp", "img/9.13-2.c2c13605.webp", "img/9.14-1.9e4e9d41.webp", "img/9.15-1.899dae9e.webp", "img/9.16-1.5571c46c.webp", "img/9.16-2.bc5ec011.webp", "img/9.16-3.b7b81a19.webp", "img/9.16-4.7c140b53.webp", "img/9.16-5.c44d6fa9.webp", "img/9.17-1.92b7c9b1.webp", "img/9.2-1.1f8fa4b9.webp", "img/9.3-1.991ce93e.webp", "img/9.3-2.d7ef8871.webp", "img/9.3-3.7a680c9e.webp", "img/9.3-4.daa5e274.webp", "img/9.4-1.c65030ed.webp", "img/9.4-2.52498ce0.webp", "img/9.4-3.260e1869.webp", "img/9.4-4.0b0a068d.webp", "img/9.5-1.a693728a.webp", "img/9.5-2.9fe045c5.webp", "img/9.5-3.37ce1740.webp", "img/9.5-4.f50b77d7.webp", "img/9.5-5.e3935edf.webp", "img/9.5-6.94808309.webp", "img/9.6-1.9e3d01f6.webp", "img/9.7-1.fd9ca712.webp", "img/9.7-2.ee6bfdf6.webp", "img/9.8-1.4183c9d2.webp", "img/9.9-1.021b93fe.webp", "maps/r1.0744b97a.webp", "maps/r1_detail.b688f065.webp", "maps/r2.2c601cf0.webp", "maps/r3.02d10789.webp", "maps/r4.e2e4e73c.webp", "maps/r5.2415cf3a.webp", "maps/r6.e87c93f2.webp", "maps/r7.acf4d2cb.webp", "maps/r7_detail.99a7bc18.webp", "maps/r8.1ad7d050.webp", "maps/r8_detail.079fe64b.webp", "maps/r9.7a878d86.webp"];
const SCOPE = new URL(self.registration.scope);
const PRE = "sg:" + (NS || SCOPE.pathname) + ":";
const SHELL = PRE + "shell:" + VERSION;
const RT = PRE + "rt", RT_MAX = 300;
const META = "__pack__";
const HASHED = /\.[0-9a-f]{8}\.[a-z0-9]+$/;
const abs = (rel) => new URL(rel, SCOPE).href;
const relOf = (href) => href.startsWith(SCOPE.href) ? href.slice(SCOPE.href.length).split(/[?#]/)[0] : null;

const ownCaches = async () => (await caches.keys()).filter((k) => k.startsWith(PRE));
const regionCaches = async () => (await ownCaches()).filter((k) => /^r[^:]+$/.test(k.slice(PRE.length)));
async function readMeta(c) { const r = await c.match(abs(META)); try { return r ? await r.json() : null; } catch (e) { return null; } }
const writeMeta = (c, m) => c.put(abs(META), new Response(JSON.stringify(m), { headers: { "Content-Type": "application/json" } }));

// run fn over items, n at a time; each item gets `tries` attempts; rejects if any item finally fails
async function pool(items, n, fn, tries = 3) {
  const todo = [...items];
  let failed = null;
  const worker = async () => {
    while (todo.length && !failed) {
      const it = todo.shift();
      for (let i = 0; ; i++) {
        try { await fn(it); break; } catch (e) { if (i + 1 >= tries) { failed = e; break; } }
      }
    }
  };
  await Promise.all(Array.from({ length: n }, worker));
  if (failed) throw failed;
}
// fetch and check: HTTP ok and (when known) the exact byte size from packs.json
async function fetchChecked(rel, size) {
  const r = await fetch(abs(rel), { cache: HASHED.test(rel) ? "default" : "no-cache" });
  if (!r.ok) throw new Error(rel + " " + r.status);
  const buf = await r.arrayBuffer();
  if (size != null && buf.byteLength !== size) throw new Error(rel + " size " + buf.byteLength + " != " + size);
  return new Response(buf, { headers: { "Content-Type": r.headers.get("Content-Type") || "application/octet-stream" } });
}
async function shellPacks() {
  const r = await (await caches.open(SHELL)).match(abs("packs.json"));
  try { return r ? await r.json() : null; } catch (e) { return null; }
}
async function missing(c, want) {
  const have = new Set((await c.keys()).map((q) => relOf(q.url)));
  const out = [];
  want.files.forEach((f, i) => { if (!have.has(f)) out.push([f, want.sizes[i]]); });
  return out;
}
// switch a region cache to the new list, but only when every new file is already there; then drop files it no longer needs
async function finalize(name, packs) {
  const id = name.slice(PRE.length + 1), c = await caches.open(name);
  const want = packs && packs.regions && packs.regions[id];
  if (!want) { if (packs) await caches.delete(name); return; } // region gone, or the site fits in the shell now
  const meta = await readMeta(c);
  if (meta && meta.done && meta.ver === want.ver) return;
  if ((await missing(c, want)).length) return; // old version stays complete and in use
  const keep = new Set(want.files);
  for (const q of await c.keys()) { const r = relOf(q.url); if (r !== META && !keep.has(r)) await c.delete(q); }
  await writeMeta(c, { id, ver: want.ver, done: true, bytes: want.bytes, n: want.files.length, t: Date.now() });
}

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(SHELL);
    const others = (await ownCaches()).filter((k) => k !== SHELL);
    await pool(SHELL_FILES, 4, async (a) => {
      if (await c.match(abs(a))) return;
      if (HASHED.test(a)) { // same name = same bytes: copy from an older shell or a region pack
        for (const k of others) { const hit = await (await caches.open(k)).match(abs(a)); if (hit) { await c.put(abs(a), hit); return; } }
      }
      await c.put(abs(a), await fetchChecked(a));
    });
    // small updates of downloaded regions are fetched now (added next to the old files), so that once this version
    // takes over they are complete; big ones wait for the user ("有更新 x MB": they may be on mobile data)
    const packs = await shellPacks();
    if (packs && packs.mode === "region") {
      for (const name of await regionCaches()) {
        const id = name.slice(PRE.length + 1), want = packs.regions[id], rc = await caches.open(name);
        const meta = await readMeta(rc);
        if (!want || !meta || !meta.done || meta.ver === want.ver) continue;
        const miss = await missing(rc, want);
        if (miss.reduce((a, [, s]) => a + s, 0) > packs.auto) continue;
        await pool(miss, 4, async ([f, size]) => rc.put(abs(f), await fetchChecked(f, size)));
      }
    }
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await ownCaches()) if (k.startsWith(PRE + "shell:") && k !== SHELL) await caches.delete(k);
    // the pre-namespace single cache "seichi-<ver>" of this same site (other sites on this origin keep theirs)
    for (const k of await caches.keys()) {
      if (/^seichi-[0-9a-f]+$/.test(k) && await (await caches.open(k)).match(abs("data.json"))) await caches.delete(k);
    }
    const packs = await shellPacks();
    for (const name of await regionCaches()) await finalize(name, packs);
    PMAP = null;
    await self.clients.claim();
  })());
});

// file -> region id, from the current packs.json
let PMAP = null;
async function regionOf(rel) {
  if (!PMAP) {
    PMAP = new Map();
    const p = await shellPacks();
    if (p && p.regions) for (const [id, r] of Object.entries(p.regions)) for (const f of r.files) PMAP.set(f, id);
  }
  return PMAP.get(rel);
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || url.searchParams.has("pk")) return; // ?pk: the page's own pack downloader
  e.respondWith(respond(req, url));
});
async function respond(req, url) {
  const shell = await caches.open(SHELL);
  let hit = await shell.match(req, { ignoreSearch: true }) ||
    (req.mode === "navigate" ? await shell.match(abs("./")) || await shell.match(abs("index.html")) : null);
  if (hit) return hit;
  const rel = relOf(url.href), rid = rel && await regionOf(rel);
  const names = await ownCaches();
  const order = [rid != null && PRE + "r" + rid, ...names.filter((n) => n !== SHELL)].filter((n, i, a) => n && a.indexOf(n) === i && names.includes(n));
  for (const n of order) { hit = await (await caches.open(n)).match(req, { ignoreSearch: true }); if (hit) return hit; }
  try {
    const r = await fetch(req);
    if (r.ok && rel && /^(img|maps|thumb|cover)\//.test(rel)) {
      const target = rid != null && names.includes(PRE + "r" + rid) ? PRE + "r" + rid : RT;
      const c = await caches.open(target);
      await c.put(req, r.clone());
      if (target === RT) { const ks = await c.keys(); for (const k of ks.slice(0, Math.max(0, ks.length - RT_MAX))) await c.delete(k); }
    }
    return r;
  } catch (err) {
    return new Response("offline", { status: 503 });
  }
}

self.addEventListener("message", async (e) => {
  if (e.data && e.data.type === "status") {
    const keys = await (await caches.open(SHELL)).keys();
    e.source.postMessage({ type: "status", version: VERSION, total: SHELL_FILES.length, cached: Math.min(keys.length, SHELL_FILES.length) });
  }
});
