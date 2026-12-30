await L.git('[data-b=birak_]'); yaz(await L.yazi('.say[data-s=sor]')); await L.git('.say [data-b="sorB:0"]'); await L.sure(.6); await fr(1); await shot('d12c'); yaz(await L.yazi());
// give the first one to the team by the button
await L.git('.mk:not(.dar) [data-b^="ekibe:"]'); await fr(1); await shot('ekibe'); yaz('ekibe', await L.yazi('.gorl')); await bas('.gorl button:not(:disabled)'); await L.sure(4); await fr(1); await shot('ekipte'); yaz(await L.yazi('.tost'), await L.yazi('.ekb'));
await ev('ISLETME.D.ayar.hiz=4'); await L.gun(3, 1);
