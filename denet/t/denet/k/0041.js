globalThis.E={isaret:[[128,358],[152,384],[185,390],[212,384],[230,360]],orta:[[150,352],[167,366],[195,373],[222,366],[242,352]],yuzuk:[[152,356],[170,374],[195,380],[225,372],[248,356]],serce:[[172,362],[185,380],[205,389],[225,384],[236,372]]};globalThis.Y={bas:568,isaret:615,orta:661,yuzuk:707,serce:754};
for(const k in E){await gorus(Y[k]);await cek(E[k].map(([x,y])=>[x,y+62]),{px:5});await bekle(.4)}
await fr(1);await shot('K0');
await dok(177,735);await bekle(.5);for(const k in E){await gorus(Y[k]);await fr(1);await shot('K_'+k)}
