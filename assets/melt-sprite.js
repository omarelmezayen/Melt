/* MELT · the shared SVG sprite: logo letters, the wax seal, the icon set. Loaded once in index.html's <head>; each time
   a page of the one-page site opens, the router calls MELT_SPRITE() first thing, so every <use> on the page resolves
   before anything paints. */

/* The brand's wax seal (MELT_Website_Wax_Seal.png), drawn as a vector so it works at every size: an irregular
   eight-lobed drop of wax, a thick glossy rim, a recessed disc with a fine embossed edge, two short arcs either side
   of the middle word, and curved lines of text above and below. Every badge on the site is this one seal. */
window.MELT_SEAL = (cx, cy, r) => {
  const pts = [];
  for (let i = 0; i < 240; i++) {
    const a = i / 240 * Math.PI * 2;
    // eight soft lobes, made a little uneven like poured wax
    const k = 1 + .052 * Math.cos(8 * a + .35) + .016 * Math.cos(3 * a + 1.2) + .011 * Math.cos(5 * a + 2.4);
    pts.push([cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k]);
  }
  return 'M' + pts.map(p => p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join('L') + 'Z';
};
window.MELT_SPRITE = () => document.body.insertAdjacentHTML('afterbegin', String.raw`<svg class="sprite" aria-hidden="true" focusable="false">
  <defs>
    <path id="sealOutline" d="${MELT_SEAL(50, 50, 46.5)}"/>
    <radialGradient id="gSealBody" cx=".38" cy=".3" r=".78"><stop offset="0" stop-color="#EC3D43"/><stop offset=".5" stop-color="#CC151D"/><stop offset="1" stop-color="#930B12"/></radialGradient>
    <radialGradient id="gSealPit" cx=".42" cy=".36" r=".72"><stop offset="0" stop-color="#D51B22"/><stop offset="1" stop-color="#AA1018"/></radialGradient>
    <linearGradient id="gSealGloss" x1=".15" y1="0" x2=".65" y2=".85"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <path id="sealTop" d="M23.5 50A26.5 26.5 0 0 1 76.5 50"/>
    <path id="sealBot" d="M21.2 50A28.8 28.8 0 0 0 78.8 50"/>
  </defs>
  <symbol id="seal" viewBox="0 0 100 100" overflow="visible">
    <use href="#sealOutline" fill="url(#gSealBody)"/>
    <use href="#sealOutline" fill="url(#gSealGloss)"/>
    <circle cx="50" cy="50" r="34.5" fill="url(#gSealPit)"/>
    <circle cx="49.3" cy="49.3" r="34.5" fill="none" stroke="#5C060B" stroke-opacity=".4" stroke-width="1.5"/>
    <circle cx="50.7" cy="50.7" r="34.5" fill="none" stroke="#FF9A9D" stroke-opacity=".4" stroke-width="1.1"/>
    <circle cx="50" cy="50" r="31.2" fill="none" stroke="#FFF1E7" stroke-opacity=".16" stroke-width=".7"/>
    <path d="M38.2 35.6A21.5 21.5 0 0 1 61.8 35.6M38.2 64.4A21.5 21.5 0 0 0 61.8 64.4" fill="none" stroke="#FFF1E7" stroke-width="1.3" stroke-linecap="round"/>
  </symbol>
  <!-- the same seal made to be read at a glance (a product's "Save 126" or "Best seller"): a wider pit and a thinner
       rim, so its words can be set straight and big (see stampSVG in melt.js) -->
  <symbol id="sealStamp" viewBox="0 0 100 100" overflow="visible">
    <use href="#sealOutline" fill="url(#gSealBody)"/>
    <use href="#sealOutline" fill="url(#gSealGloss)"/>
    <circle cx="50" cy="50" r="38.5" fill="url(#gSealPit)"/>
    <circle cx="49.3" cy="49.3" r="38.5" fill="none" stroke="#5C060B" stroke-opacity=".4" stroke-width="1.5"/>
    <circle cx="50.7" cy="50.7" r="38.5" fill="none" stroke="#FF9A9D" stroke-opacity=".4" stroke-width="1.1"/>
    <circle cx="50" cy="50" r="35.6" fill="none" stroke="#FFF1E7" stroke-opacity=".16" stroke-width=".7"/>
  </symbol>
  <defs>
    <path id="lg-m" d="M364.7 52.1C360.7 45 358.8 43.7 356.3 40.6C353.7 37.5 351.8 35.6 349.4 33.5C347 31.3 344.4 29.3 341.9 27.6C339.4 25.9 336.8 24.6 334.4 23.5C331.9 22.3 329.8 21.5 327.3 20.8C324.7 20.1 322.7 19.4 319 19.1C315.3 18.8 308.3 18.9 305 19C301.8 19.1 302.9 18.8 299.3 19.8C295.8 20.8 288 23.2 283.5 25C279 26.8 276.2 28.4 272.6 30.6C269 32.9 265.2 35.7 261.8 38.4C258.4 41.1 255.2 43.9 252.3 46.8C249.4 49.6 247.7 51.8 244.6 55.6C241.5 59.3 237.2 64.5 233.8 69.3C230.4 74.1 226.1 81.6 223.9 84.5C221.8 87.4 221.7 86.6 220.8 86.6C219.9 86.6 221.5 89.2 218.6 84.5C215.6 79.8 206.9 64.5 202.9 58.4C198.9 52.2 196.9 50.5 194.6 47.6C192.2 44.8 191 43.5 188.7 41.3C186.3 39.1 184.2 36.8 180.6 34.6C177 32.3 170.7 29.1 167 27.7C163.4 26.3 161.7 26.4 158.7 26.1C155.6 25.8 153 25.5 148.7 26.1C144.5 26.7 137.5 28.3 133.2 29.6C128.9 30.9 126.3 32.2 122.9 33.8C119.5 35.5 117.3 36.4 112.9 39.5C108.4 42.5 101.3 47.6 96 52.2C90.8 56.7 86.7 60.7 81.3 66.9C75.8 73.2 70.2 80 63.5 89.8C56.8 99.6 47.1 115.3 41.1 125.5C35.1 135.8 31.6 142.9 27.4 151.4C23.1 159.9 18.9 168.6 15.6 176.5C12.3 184.4 9.6 191.8 7.5 198.7C5.5 205.6 4.2 213 3.3 217.9C2.4 222.9 2.3 224.7 2 228.4C1.8 232.1 1.6 235.6 2 240.4C2.5 245.2 3.1 251.9 4.8 257.2C6.4 262.6 9 268.2 11.8 272.5C14.6 276.9 17.8 280.3 21.6 283.3C25.5 286.3 31.7 289.1 35 290.6C38.2 292.1 38.8 292 41.2 292.6C43.7 293.1 46.4 293.7 49.7 293.9C52.9 294.1 57.3 294.1 60.6 293.9C63.8 293.7 66.1 293.2 69 292.6C71.9 291.9 75.2 291 78 290C80.7 289 82 288.6 85.5 286.5C89.1 284.4 95.2 280.4 99 277.4C102.8 274.4 105.2 271.9 108.3 268.6C111.4 265.3 114.4 261.7 117.5 257.4C120.7 253.2 123.6 249.5 127.5 243.3C131.4 237.1 138.3 224.3 140.9 220.2C143.5 216 142.4 218.4 143.1 218.4C143.8 218.4 143.7 217.2 145 220.3C146.2 223.3 148.6 231.7 150.7 236.8C152.9 242 155.6 247.1 158 251.3C160.3 255.4 162.9 258.9 164.9 261.6C166.9 264.3 168.2 265.8 169.9 267.5C171.6 269.1 172.5 270 175 271.8C177.4 273.5 181.2 276.4 184.7 278C188.3 279.7 192.7 280.9 196.3 281.6C200 282.4 203.4 282.7 206.7 282.7C210 282.7 213.5 282 216.2 281.5C218.8 281 220.3 280.6 222.5 279.8C224.7 279 226.9 278.2 229.5 276.9C232 275.5 234.9 273.8 237.6 271.9C240.4 269.9 243.3 267.6 245.8 265.1C248.4 262.7 250 260.7 252.8 257C255.6 253.3 258.2 250.6 262.7 242.9C267.2 235.2 276.7 216.4 279.9 210.7C283.1 204.9 281.3 208.6 281.8 208.6C282.4 208.5 281.9 205.8 283.2 210.4C284.4 214.9 287.1 228.4 289.4 235.8C291.7 243.2 294.5 249.5 297.2 254.8C299.9 260.1 302.9 264.1 305.8 267.7C308.6 271.2 312 274.1 314.2 276.1C316.4 278.1 316.7 278.2 318.9 279.5C321 280.9 324.4 283 327.2 284.3C330.1 285.6 332.4 286.4 336.1 287.3C339.7 288.2 345.4 289.3 349 289.8C352.7 290.2 354.6 290.2 357.9 290C361.3 289.7 365.6 289.1 369.2 288.3C372.9 287.5 377.1 286 379.9 285C382.7 284 383.7 283.4 385.9 282.1C388 280.7 390.6 278.9 392.8 277C395 275.1 396.9 273.2 398.9 270.6C400.9 268.1 403.1 264.5 404.7 261.8C406.3 259 407.4 257.1 408.6 254.1C409.8 251 411 248.1 412 243.4C413.1 238.7 414.5 232.1 415 225.6C415.4 219.2 415.2 209.9 415 204.6C414.8 199.4 414.6 199.3 413.8 194.1C413 189 411.6 180.7 410 173.7C408.5 166.7 406.5 158.8 404.6 152C402.7 145.1 402.6 143.9 398.5 132.5C394.4 121 385.9 96.5 380.2 83.1C374.6 69.7 368.7 59.2 364.7 52.1Z"/>
    <path id="lg-e" d="M592.6 15.1C589.5 13.9 586.3 12.9 582.1 11.9C577.8 10.9 571.9 9.8 567.2 9.2C562.5 8.5 559.1 8.2 553.7 8C548.2 7.9 541.6 7.7 534.7 8.1C527.9 8.4 519.4 9.3 512.6 10.2C505.8 11.1 499.9 12.2 493.9 13.4C488 14.7 482.7 16 476.7 17.8C470.8 19.6 463.3 22.3 458.2 24.3C453 26.3 450.3 27.5 445.9 29.9C441.6 32.2 436.7 34.9 432.2 38.6C427.7 42.2 422 48 418.8 51.5C415.5 55.1 414.7 56.6 412.8 60.1C410.9 63.6 408.6 68.5 407.3 72.4C405.9 76.2 405.2 79.7 404.5 83.3C403.8 86.8 403.3 90.5 403.1 93.7C402.8 96.9 402.7 98.1 403.1 102.6C403.5 107.1 402.8 108.9 405.4 120.7C407.9 132.5 415.5 160.6 418.4 173.3C421.3 185.9 422 188.8 422.8 196.5C423.6 204.1 423.4 212.1 423 219.4C422.5 226.6 420.6 234.7 420.1 240.2C419.7 245.6 419.7 248 420.3 252C420.9 256.1 422.1 260.9 423.7 264.6C425.2 268.3 427.4 271.6 429.6 274.4C431.7 277.2 433.5 279 436.7 281.3C439.8 283.6 444 286.3 448.3 288.3C452.6 290.3 456.9 291.8 462.6 293.3C468.2 294.7 476.9 296.1 482.1 296.9C487.2 297.7 485.4 297.8 493.6 298C501.9 298.2 520.4 298.6 531.6 297.9C542.8 297.2 553.9 295 560.9 293.8C567.9 292.6 569.3 291.8 573.5 290.6C577.7 289.3 582.1 287.8 585.9 286.2C589.8 284.5 593.5 282.7 596.8 280.7C600.2 278.6 603.2 276.4 606 273.7C608.7 271.1 611.4 267.8 613.4 264.9C615.3 262 616.6 259.6 617.8 256.4C619.1 253.2 620.1 249.8 620.7 245.5C621.2 241.2 621.1 234.2 621 230.7C620.8 227.1 620.8 227.1 619.9 224.1C619 221.1 617.3 216.2 615.7 212.8C614 209.5 612.2 206.6 609.8 204C607.5 201.5 604.4 199.2 601.5 197.4C598.7 195.5 595.8 194.1 592.9 193.1C589.9 192.1 587 191.4 583.6 191.1C580.3 190.8 576.3 190.9 572.8 191.3C569.3 191.7 567.2 192.1 562.7 193.5C558.3 194.9 549.9 198.3 546.1 199.5C542.2 200.7 541.8 200.8 539.6 200.9C537.4 201 534.7 201 532.9 200.4C531 199.7 529.5 198.3 528.4 197.1C527.3 195.8 526.8 194.2 526.5 192.9C526.2 191.6 526.4 190.6 526.8 189.4C527.2 188.1 528.1 186.4 529.1 185.2C530.1 184.1 531.4 183.1 532.9 182.4C534.5 181.7 535.6 181.1 538.5 181C541.4 181 546.5 181.9 550.1 182C553.6 182 556.4 182.2 559.8 181.3C563.1 180.5 566.9 178.9 570.2 177.1C573.5 175.2 577 172.6 579.5 170.4C581.9 168.1 583.1 166.4 584.8 163.6C586.6 160.8 588.8 156.2 590 153.4C591.2 150.7 591.4 149.6 591.7 147C592.1 144.5 592.2 140.9 592 138.2C591.8 135.4 591.4 132.9 590.7 130.7C590 128.4 588.8 126.3 587.8 124.7C586.8 123.1 586.4 122.5 584.7 121.1C583 119.7 580.4 117.6 577.5 116.3C574.7 115 570.6 113.9 567.7 113.4C564.8 112.8 562.9 112.8 559.9 113.1C556.9 113.3 553.3 114.1 549.7 115C546 115.9 540.8 117.9 538.1 118.5C535.4 119.1 534.7 118.9 533.4 118.8C532.2 118.7 531.7 118.4 530.8 117.9C529.9 117.4 528.6 116.5 527.8 115.6C527 114.7 526.3 113.4 525.9 112.5C525.6 111.5 525.4 110.9 525.6 109.9C525.7 108.8 526.1 107.5 526.7 106.4C527.2 105.3 527.9 104.3 529 103.4C530 102.4 531.6 101.5 533 100.9C534.4 100.2 536.2 99.8 537.5 99.5C538.9 99.3 536.9 98.8 541.2 99.3C545.6 99.9 558.2 102.4 563.7 102.8C569.1 103.2 570.9 102.2 574.1 101.6C577.3 100.9 579.4 100.5 583 99C586.6 97.4 592.2 94.4 595.5 92.2C598.8 90.1 600.8 88.1 602.9 86C604.9 84 605.8 82.7 607.6 80C609.4 77.3 612.2 73 613.7 70.1C615.2 67.1 615.8 64.8 616.5 62.1C617.2 59.3 617.8 56.8 618 53.6C618.1 50.5 618 46.3 617.3 42.9C616.7 39.5 615.4 36.2 613.9 33.3C612.4 30.4 610.5 27.7 608.3 25.4C606.1 23.1 603.3 21.2 600.7 19.5C598.1 17.7 595.7 16.4 592.6 15.1Z"/>
    <path id="lg-l" d="M667.7 6.4C664.3 7.6 661.9 8.7 658.5 10.7C655.2 12.7 650.5 16.1 647.7 18.5C644.9 20.8 643.8 21.9 641.5 24.8C639.2 27.7 636.1 32 633.9 35.9C631.7 39.8 630 43.9 628.3 48.2C626.7 52.5 625.5 55.9 624 61.5C622.5 67 620.8 74.1 619.3 81.5C617.9 88.9 616.5 96.2 615.3 105.8C614.1 115.5 612.6 128.4 612 139.5C611.5 150.6 611.8 164.9 612 172.5C612.2 180.1 612.5 180.8 613.1 185C613.8 189.2 614.1 192.2 616 197.8C617.8 203.5 621.7 210.3 624.2 218.8C626.8 227.3 629.6 242.6 631.4 248.9C633.1 255.3 633.4 254.2 634.8 256.8C636.1 259.5 637 261.5 639.6 264.9C642.3 268.3 646.9 274.1 650.5 277.4C654 280.7 657.7 282.8 660.7 284.6C663.7 286.4 665.7 287.3 668.5 288.4C671.2 289.5 672 290.2 677.3 291.4C682.7 292.6 693.1 294.9 700.5 295.8C707.9 296.7 715.5 297 722 297C728.5 297 734.1 296.4 739.6 295.9C745 295.4 749.3 294.9 754.7 293.8C760.1 292.7 766.4 291.2 771.9 289.4C777.3 287.5 783.2 284.7 787.2 282.6C791.2 280.5 793.3 279 795.9 276.9C798.5 274.7 800.6 272.8 802.9 269.9C805.2 266.9 807.7 263.2 809.6 259.2C811.5 255.2 813.2 250 814.2 245.7C815.3 241.4 815.7 237.3 816 233.4C816.2 229.6 816.3 227.1 815.7 222.6C815 218 813.2 210.3 812 206C810.8 201.8 809.8 200 808.3 197.3C806.8 194.5 805 191.7 803 189.3C801.1 186.9 799.1 184.8 796.8 183C794.5 181.2 792.2 179.8 789.5 178.5C786.8 177.3 784.2 176.3 780.5 175.5C776.8 174.8 771.1 174.2 767.1 174.1C763.1 174.1 760.9 174.9 756.5 175C752.1 175.1 744.3 175.2 740.7 174.6C737.1 174 736.5 173.1 734.8 171.5C733.2 169.9 731.8 167.3 730.8 165C729.9 162.6 729.4 161.3 729.1 157.6C728.8 153.9 728.8 147.5 729.3 142.7C729.8 137.9 729.8 137.5 731.9 128.8C734 120.2 739.5 101.4 741.8 90.9C744.1 80.4 745.3 72.3 746 65.6C746.6 58.9 746.2 54.7 745.9 50.7C745.7 46.6 745.1 44.2 744.4 41.3C743.8 38.4 743.3 36.5 741.9 33.4C740.5 30.2 738.2 25.7 736 22.5C733.8 19.4 730.6 16.5 728.6 14.6C726.6 12.7 726.2 12.4 724.1 11.1C721.9 9.7 718.5 7.8 715.6 6.6C712.7 5.4 710.9 4.5 706.7 3.8C702.5 3 695.1 2.1 690.5 2.1C685.9 2.1 682.9 2.9 679.1 3.6C675.3 4.3 671.2 5.2 667.7 6.4Z"/>
    <path id="lg-t" d="M1002.7 11.2C997.7 9.3 992.5 7.8 984.9 6.4C977.3 5 965.3 3.8 957.3 3.1C949.2 2.4 950.5 2.2 936.7 2C923 1.8 888.5 1.8 874.7 2C861 2.2 862.8 2.2 854.2 3.1C845.6 4 831 5.8 822.9 7.3C814.8 8.7 810.1 10.3 805.6 11.6C801.2 12.9 799.1 13.9 796 15.3C792.9 16.7 789.4 18.6 786.8 20.1C784.2 21.7 783 22.4 780.6 24.6C778.2 26.7 774.4 30.5 772.2 33C770.1 35.5 769.1 37.2 767.8 39.4C766.4 41.6 765.4 42.5 764.3 46.3C763.1 50.1 761.5 57.8 761 62C760.5 66.3 760.8 68.6 761.2 71.9C761.6 75.2 762.6 79.3 763.4 82C764.2 84.7 764.8 86.1 765.9 88.2C767 90.3 768.2 92.4 770.2 94.7C772.2 97 774.9 100 777.9 101.9C780.9 103.8 784.6 105.2 788.4 106.2C792.1 107.2 795.8 107.8 800.6 108C805.5 108.1 812.9 106.9 817.2 107.1C821.5 107.3 823.8 108 826.4 109.1C829 110.1 831 111.1 832.8 113.1C834.6 115.1 836.5 118.9 837.3 121.2C838.2 123.5 838 124.5 838 126.9C838 129.3 839.2 127.9 837.5 135.7C835.7 143.5 829.7 163.5 827.3 173.5C824.9 183.5 824 190.3 823.2 195.8C822.3 201.2 822.2 202.6 822 206.3C821.9 210.1 821.8 213.9 822 218.3C822.3 222.7 822.5 227.1 823.5 232.7C824.5 238.3 826.5 246.6 828.2 251.9C829.8 257.1 831.5 260.5 833.4 264.1C835.2 267.8 836.9 270.5 839.5 273.7C842.1 277 846.4 281.2 849 283.5C851.7 285.9 852.8 286.4 855.4 287.9C858.1 289.3 861.6 291.2 865 292.3C868.4 293.5 872.1 294.2 876 294.8C879.9 295.3 884.7 295.4 888.5 295.4C892.3 295.4 895.2 295.3 899 294.8C902.7 294.2 907.5 293.2 911 292.3C914.4 291.4 916.7 290.6 919.7 289.3C922.7 288 926.4 286 928.9 284.4C931.5 282.8 932.5 282.2 935.1 279.9C937.6 277.6 941.4 274.1 944.1 270.6C946.8 267.2 949.1 263.9 951.3 259.1C953.6 254.4 956.3 247 957.8 242.4C959.2 237.7 959.5 236.3 959.9 231.3C960.3 226.3 960.4 217.8 960 212.3C959.6 206.8 958.6 202.7 957.7 198.3C956.7 193.9 957.1 194 954.2 185.7C951.3 177.4 942.8 155.8 940.3 148.4C937.8 140.9 939 143.8 939.2 140.9C939.4 138 940.4 133.8 941.5 130.9C942.5 128 944 125.6 945.7 123.4C947.3 121.3 949.7 119.2 951.3 117.8C952.9 116.4 953.6 116.1 955.3 115.2C956.9 114.3 956.9 113.7 961.4 112.3C965.9 111 976.6 108.8 982.3 107.2C988 105.6 991.9 104.2 995.7 102.7C999.5 101.2 1002.2 99.7 1005 98.2C1007.7 96.7 1009.7 95.4 1012.1 93.5C1014.5 91.6 1017.2 89 1019.2 86.7C1021.2 84.3 1022.9 81.9 1024.3 79.5C1025.7 77.2 1026.8 75.3 1027.8 72.6C1028.8 70 1029.9 68.1 1030.4 63.7C1030.9 59.2 1030.9 50 1030.7 46C1030.6 42 1030.2 42 1029.3 39.5C1028.5 37 1026.8 33.2 1025.6 30.8C1024.4 28.4 1023.7 27.3 1021.9 25.2C1020.2 23.1 1018.2 20.5 1015 18.2C1011.8 15.9 1007.8 13.2 1002.7 11.2Z"/>
    <path id="lg-tm1" d="M1030.9 6.1C1027.9 6.4 1030.2 6.9 1030.1 7.6C1029.9 8.3 1030 9.9 1030.1 10.5C1030.2 11 1029.8 10.8 1030.7 10.9C1031.6 11 1034.4 10.8 1035.6 11.1C1036.7 11.4 1037.3 9.5 1037.7 12.9C1038.2 16.3 1037.5 28.4 1038.1 31.6C1038.8 34.8 1040.9 32 1041.8 32C1042.6 32 1043.2 32.1 1043.4 31.4C1043.7 30.8 1043.2 28.8 1043.3 27.9C1043.4 27.1 1043.9 27 1043.9 26.3C1043.8 25.6 1043.1 26 1043 23.7C1042.9 21.5 1042.9 15 1043.3 12.8C1043.7 10.7 1044.3 11.5 1045.5 11.1C1046.6 10.7 1049.4 10.8 1050.3 10.6C1051.2 10.4 1050.8 10.5 1050.9 9.9C1051 9.3 1050.9 7.6 1050.8 7C1050.7 6.4 1050.6 6.5 1050.2 6.4C1049.8 6.2 1051.6 6 1048.4 6C1045.2 6 1034 5.9 1030.9 6.1Z"/>
    <path id="lg-tm2" d="M1055.1 6.2C1054.1 10.5 1054.4 27.5 1055.2 31.8C1056 36.1 1059 33.9 1059.8 31.8C1060.6 29.7 1059.9 21.4 1060 19C1060.1 16.6 1060.5 17.7 1060.7 17.5C1060.9 17.2 1060.9 17.2 1061.3 17.6C1061.7 18 1062.6 19.1 1062.9 20C1063.2 20.9 1062.8 22 1063.1 22.9C1063.4 23.9 1064.1 24.2 1064.6 25.5C1065.1 26.8 1065.6 29.8 1066.1 30.9C1066.6 32 1067 31.8 1067.6 31.9C1068.1 32.1 1068.9 32.2 1069.4 31.9C1070 31.5 1070.4 30.9 1070.9 29.8C1071.3 28.7 1071.6 26.6 1072.1 25.3C1072.6 24 1073.6 22.9 1073.9 21.9C1074.2 20.8 1073.9 19.8 1074.2 18.9C1074.5 18.1 1075.3 16.9 1075.7 16.6C1076.2 16.3 1076.7 16.4 1076.9 17.1C1077.1 17.9 1076.9 18.6 1077 21.1C1077.1 23.5 1076.5 30 1077.3 31.8C1078.1 33.6 1081.1 36 1081.8 31.7C1082.6 27.5 1082.7 10.5 1081.7 6.2C1080.7 1.9 1077.2 5.9 1075.9 6C1074.7 6.1 1074.7 6.4 1074.2 6.8C1073.8 7.2 1073.5 7.3 1073.1 8.3C1072.7 9.3 1072.4 11.5 1071.9 12.8C1071.4 14.1 1070.4 15.2 1070.1 16.3C1069.7 17.3 1070 18.5 1069.7 19.1C1069.4 19.7 1068.6 20 1068.2 19.9C1067.8 19.8 1067.9 20.7 1067.1 18.6C1066.2 16.4 1064.1 9.2 1063.2 7.2C1062.3 5.1 1063 6.3 1061.6 6.1C1060.3 5.9 1056.2 1.9 1055.1 6.2Z"/>
    <path id="sparkle" d="M50 0C53 33 67 47 100 50 67 53 53 67 50 100 47 67 33 53 0 50 33 47 47 33 50 0Z"/>
    <radialGradient id="gWax" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#EE3A40"/><stop offset=".6" stop-color="#C8141C"/><stop offset="1" stop-color="#8E0B12"/></radialGradient>
  </defs>
  <symbol id="i-cookie" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.6 12.4a8.6 8.6 0 1 1-9.1-8.9 2.9 2.9 0 0 0 3.7 3.5 2.9 2.9 0 0 0 3.9 3.9 2.9 2.9 0 0 0 1.5 1.5Z"/></g><g fill="currentColor"><circle cx="8.4" cy="10.2" r="1.05"/><circle cx="12.8" cy="14.6" r="1.05"/><circle cx="8.6" cy="15.7" r="1.05"/><circle cx="16.3" cy="16.2" r=".9"/></g></symbol>
  <symbol id="i-drop" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.2c3.4 4.1 6.2 7.4 6.2 10.6a6.2 6.2 0 0 1-12.4 0C5.8 10.6 8.6 7.3 12 3.2Z"/><path d="M9.3 14.3a2.9 2.9 0 0 0 2.3 2.6"/></g></symbol>
  <symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></symbol>
  <!-- the tray, drawn: blue aluminium-look tray, baked cookie dough, the filling in the middle -->
  <symbol id="ill-tray" viewBox="0 0 120 90">
    <rect x="3" y="3" width="114" height="84" rx="17" fill="#0057C8" stroke="#3A1E14" stroke-width="4"/>
    <rect x="12" y="11" width="96" height="68" rx="11" fill="#0A3F94"/>
    <rect x="16" y="15" width="88" height="60" rx="9" fill="#E2A564"/>
    <path d="M18 29c6-4 12 2 18-1s14-5 20 0 12 4 20 0 14-3 26 1M18 62c8 3 14-2 22 0s12 4 20 1 14-3 22 0 12 2 20-1" fill="none" stroke="#C9853F" stroke-width="3" stroke-linecap="round" opacity=".75"/>
    <g fill="#5B2C17"><rect x="25" y="21" width="10" height="8" rx="2" transform="rotate(-12 30 25)"/><rect x="82" y="22" width="10" height="8" rx="2" transform="rotate(14 87 26)"/><rect x="27" y="56" width="9" height="8" rx="2" transform="rotate(10 31 60)"/><rect x="85" y="57" width="8" height="7" rx="2"/><rect x="58" y="63" width="7" height="6" rx="2" transform="rotate(-20 61 66)"/></g>
    <ellipse cx="60" cy="45" rx="18" ry="13.5" fill="#7A3F24"/>
    <path d="M51 45c0-5 6-8 10.5-6s5 7 1 9-7-1-5-3" fill="none" stroke="#B57A4E" stroke-width="2.6" stroke-linecap="round"/>
  </symbol>
  <!-- ───────── MELT icons ─────────
       Feature icons (mi-*): 32-unit grid. A line drawing (currentColor, 2-unit round strokes) over a flat shape in
       --mi-a, set 2 units down-right like a two-colour print slightly off register. --mi-bg is the surface colour,
       used where a line has to cut through. UI icons (ui-*): 24-unit grid, lines only, for controls. -->
  <symbol id="mi-truck" viewBox="0 0 32 32">
    <g style="fill:var(--mi-a,#D71920);transform:translate(var(--mi-x,2px),var(--mi-y,2px))"><rect x="3.5" y="9" width="14.5" height="13.5" rx="1.8"/><path d="M18 13.5h5.3l4.2 4.3v4.7H18z"/></g>
    <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="9" width="14.5" height="13.5" rx="1.8"/><path d="M18 13.5h5.3l4.2 4.3v4.7H18M21.6 13.5v4.6h5.6"/><circle cx="9.5" cy="23" r="2.7" style="fill:var(--mi-bg,#FFF1E7)"/><circle cx="22.4" cy="23" r="2.7" style="fill:var(--mi-bg,#FFF1E7)"/><path d="M7 13h6.5"/></g>
  </symbol>
  <symbol id="mi-oven" viewBox="0 0 32 32">
    <g style="fill:var(--mi-a,#D71920);transform:translate(var(--mi-x,2px),var(--mi-y,2px))"><rect x="8" y="14.5" width="16" height="8.5" rx="1.5"/></g>
    <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="24" height="22" rx="3.5"/><path d="M4 10.5h24M19 7.8h4.5"/><rect x="8" y="14.5" width="16" height="8.5" rx="1.5"/><circle cx="8.6" cy="7.8" r=".4"/><circle cx="12.6" cy="7.8" r=".4"/></g>
  </symbol>
  <symbol id="mi-timer" viewBox="0 0 32 32">
    <g style="fill:var(--mi-a,#D71920);transform:translate(var(--mi-x,2px),var(--mi-y,2px))"><circle cx="16" cy="18" r="9.5"/></g>
    <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="18" r="9.5"/><path class="hand" d="M16 18l3.6-3.6"/><path d="M13 4.5h6M16 4.5v4M24.6 9.4l1.9-1.9"/></g>
  </symbol>
  <symbol id="mi-snow" viewBox="0 0 32 32">
    <g style="fill:var(--mi-a,#D71920);transform:translate(var(--mi-x,2px),var(--mi-y,2px))"><circle cx="16" cy="16" r="7"/></g>
    <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4v24M5.6 10l20.8 12M5.6 22l20.8-12M12.8 4.8 16 7.6l3.2-2.8M12.8 27.2 16 24.4l3.2 2.8M24.1 24.4l-.8-4.2 4-1.4M7.9 7.6l.8 4.2-4 1.4M24.1 7.6l-.8 4.2 4 1.4M7.9 24.4l.8-4.2-4-1.4"/></g>
  </symbol>
  <symbol id="mi-cash" viewBox="0 0 32 32">
    <g style="fill:var(--mi-a,#D71920);transform:translate(var(--mi-x,2px),var(--mi-y,2px))"><rect x="4" y="9" width="24" height="14" rx="2.5"/></g>
    <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="9" width="24" height="14" rx="2.5"/><circle cx="16" cy="16" r="3.3"/><path d="M8.5 13v6M23.5 13v6"/></g>
  </symbol>
  <symbol id="mi-noegg" viewBox="0 0 32 32">
    <g style="fill:var(--mi-a,#D71920);transform:translate(var(--mi-x,2px),var(--mi-y,2px))"><path d="M16 5.5c4.2 0 7.5 6.6 7.5 11.7S20.1 26.5 16 26.5s-7.5-4.2-7.5-9.3S11.8 5.5 16 5.5z"/></g>
    <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 5.5c4.2 0 7.5 6.6 7.5 11.7S20.1 26.5 16 26.5s-7.5-4.2-7.5-9.3S11.8 5.5 16 5.5z"/><path d="M6.5 25.5l19-19" style="stroke:var(--mi-bg,#FFF1E7)" stroke-width="5.5"/><path d="M6.5 25.5l19-19"/></g>
  </symbol>
  <symbol id="mi-leaf" viewBox="0 0 32 32">
    <g style="fill:var(--mi-a,#D71920);transform:translate(var(--mi-x,2px),var(--mi-y,2px))"><path d="M7 25C7 14 14 7 25 7c0 11-7 18-18 18z"/></g>
    <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 25C7 14 14 7 25 7c0 11-7 18-18 18z"/><path d="M5 27l13-13M12.5 18.5h4.5M15.5 15.5v-4"/></g>
  </symbol>
  <symbol id="mi-tray" viewBox="0 0 32 32">
    <g style="fill:var(--mi-a,#D71920);transform:translate(var(--mi-x,2px),var(--mi-y,2px))"><rect x="8" y="10.5" width="16" height="11" rx="2"/></g>
    <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="7.5" width="24" height="17" rx="4"/><rect x="8" y="10.5" width="16" height="11" rx="2"/><circle cx="16" cy="16" r="2.4"/></g>
  </symbol>
  <symbol id="mi-scoop" viewBox="0 0 32 32">
    <g style="fill:var(--mi-a,#D71920);transform:translate(var(--mi-x,2px),var(--mi-y,2px))"><circle cx="16" cy="12.5" r="7.5"/></g>
    <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.6 14a7.5 7.5 0 1 1 14.8 0"/><path d="M8.5 14c1.2 1.7 2.4 1.7 3.6 0s2.4-1.7 3.6 0 2.4 1.7 3.6 0 2.4-1.7 3.6 0"/><path d="M10.4 17.2 16 28l5.6-10.8"/><path d="M12.4 9.2a4 4 0 0 1 3-1.8"/></g>
  </symbol>
  <symbol id="mi-bag" viewBox="0 0 32 32">
    <g style="fill:var(--mi-a,#D71920);transform:translate(var(--mi-x,2px),var(--mi-y,2px))"><path d="M7 11h18l-1.5 15a2 2 0 0 1-2 1.8h-11a2 2 0 0 1-2-1.8z"/></g>
    <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 11h18l-1.5 15a2 2 0 0 1-2 1.8h-11a2 2 0 0 1-2-1.8z"/><path d="M12 14V9.5a4 4 0 0 1 8 0V14"/></g>
  </symbol>
  <symbol id="mi-pin" viewBox="0 0 32 32">
    <g style="fill:var(--mi-a,#D71920);transform:translate(var(--mi-x,2px),var(--mi-y,2px))"><circle cx="16" cy="13.4" r="6.5"/></g>
    <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 28s9-8.4 9-14.6a9 9 0 0 0-18 0C7 19.6 16 28 16 28z"/><circle cx="16" cy="13.4" r="3.2"/></g>
  </symbol>
  <symbol id="mi-mail" viewBox="0 0 32 32">
    <g style="fill:var(--mi-a,#D71920);transform:translate(var(--mi-x,2px),var(--mi-y,2px))"><rect x="4" y="8" width="24" height="16" rx="2.5"/></g>
    <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="8" width="24" height="16" rx="2.5"/><path d="M5 9.8l11 8.4 11-8.4"/></g>
  </symbol>
  <symbol id="mi-insta" viewBox="0 0 32 32">
    <g style="fill:var(--mi-a,#D71920);transform:translate(var(--mi-x,2px),var(--mi-y,2px))"><circle cx="16" cy="16" r="5.5"/></g>
    <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="5" width="22" height="22" rx="6.5"/><circle cx="16" cy="16" r="5.2"/><circle cx="22.3" cy="9.7" r=".5"/></g>
  </symbol>
  <symbol id="mi-gift" viewBox="0 0 32 32">
    <g style="fill:var(--mi-a,#D71920);transform:translate(var(--mi-x,2px),var(--mi-y,2px))"><rect x="5.5" y="14" width="21" height="13" rx="1.5"/></g>
    <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5.5" y="14" width="21" height="13" rx="1.5"/><rect x="4" y="9.5" width="24" height="4.5" rx="1.5"/><path d="M16 9.5V27"/><path d="M16 9.5c-1.6-3.6-6.5-5-6.5-2.2 0 2 3.4 2.2 6.5 2.2s6.5-.2 6.5-2.2c0-2.8-4.9-1.4-6.5 2.2z"/></g>
  </symbol>
  <symbol id="mi-coin" viewBox="0 0 32 32">
    <g style="fill:var(--mi-a,#D71920);transform:translate(var(--mi-x,2px),var(--mi-y,2px))"><circle cx="16" cy="16" r="10.5"/></g>
    <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="16" r="10.5"/><path d="M16 10.2c.4 3.6 1.8 5 5.4 5.4-3.6.4-5 1.8-5.4 5.4-.4-3.6-1.8-5-5.4-5.4 3.6-.4 5-1.8 5.4-5.4z"/></g>
  </symbol>
  <symbol id="mi-heart" viewBox="0 0 32 32">
    <g style="fill:var(--mi-a,#D71920);transform:translate(var(--mi-x,2px),var(--mi-y,2px))"><path d="M16 26.5S6 20.3 6 13.3a5.3 5.3 0 0 1 10-2.6 5.3 5.3 0 0 1 10 2.6c0 7-10 13.2-10 13.2z"/></g>
    <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 26.5S6 20.3 6 13.3a5.3 5.3 0 0 1 10-2.6 5.3 5.3 0 0 1 10 2.6c0 7-10 13.2-10 13.2z"/><path d="M10.2 13.2a2.6 2.6 0 0 1 2.2-2.4"/></g>
  </symbol>
  <symbol id="mi-chef" viewBox="0 0 32 32">
    <g style="fill:var(--mi-a,#D71920);transform:translate(var(--mi-x,2px),var(--mi-y,2px))"><path d="M10.5 18.5a5 5 0 0 1-.6-9.8 6.4 6.4 0 0 1 12.2-1.8 5 5 0 0 1 .4 11.6z"/></g>
    <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.5 27h11M10.5 22.5h11"/><path d="M10.5 27v-8.6a5 5 0 0 1-.6-9.7 6.4 6.4 0 0 1 12.2-1.8 5 5 0 0 1-.6 11.5V27"/></g>
  </symbol>
  <symbol id="mi-shield" viewBox="0 0 32 32">
    <g style="fill:var(--mi-a,#D71920);transform:translate(var(--mi-x,2px),var(--mi-y,2px))"><path d="M16 4.5 25.5 8v7.2c0 6.2-4.2 10.6-9.5 12.3-5.3-1.7-9.5-6.1-9.5-12.3V8z"/></g>
    <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4.5 25.5 8v7.2c0 6.2-4.2 10.6-9.5 12.3-5.3-1.7-9.5-6.1-9.5-12.3V8z"/><path d="M11.8 16.2l3 3 5.6-6"/></g>
  </symbol>
  <symbol id="mi-cookie" viewBox="0 0 32 32">
    <g style="fill:var(--mi-a,#D71920);transform:translate(var(--mi-x,2px),var(--mi-y,2px))"><path d="M27.5 16.5a11.5 11.5 0 1 1-12.1-11.9 3.9 3.9 0 0 0 4.9 4.7 3.9 3.9 0 0 0 5.2 5.2 3.9 3.9 0 0 0 2 2z"/></g>
    <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M27.5 16.5a11.5 11.5 0 1 1-12.1-11.9 3.9 3.9 0 0 0 4.9 4.7 3.9 3.9 0 0 0 5.2 5.2 3.9 3.9 0 0 0 2 2z"/></g>
    <g fill="currentColor"><circle cx="11.2" cy="13.6" r="1.4"/><circle cx="17.1" cy="19.5" r="1.4"/><circle cx="11.5" cy="20.9" r="1.4"/><circle cx="21.7" cy="21.6" r="1.2"/></g>
  </symbol>
  <symbol id="mi-drop" viewBox="0 0 32 32">
    <g style="fill:var(--mi-a,#D71920);transform:translate(var(--mi-x,2px),var(--mi-y,2px))"><path d="M16 4.3c4.5 5.5 8.3 9.9 8.3 14.1a8.3 8.3 0 0 1-16.6 0c0-4.2 3.8-8.6 8.3-14.1z"/></g>
    <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4.3c4.5 5.5 8.3 9.9 8.3 14.1a8.3 8.3 0 0 1-16.6 0c0-4.2 3.8-8.6 8.3-14.1z"/><path d="M12.4 19.1a3.9 3.9 0 0 0 3 3.5"/></g>
  </symbol>
  <symbol id="ui-search" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10.8" cy="10.8" r="6.3"/><path d="M15.6 15.6l4.6 4.6"/></g></symbol>
  <symbol id="ui-bag" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 8.5h13l-1.2 11.2a1.5 1.5 0 0 1-1.5 1.3H8.2a1.5 1.5 0 0 1-1.5-1.3L5.5 8.5Z"/><path d="M9 10.5V7a3 3 0 0 1 6 0v3.5"/></g></symbol>
  <symbol id="ui-menu" viewBox="0 0 24 24"><path d="M4 7h16M4 12h11M4 17h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></symbol>
  <symbol id="ui-close" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></symbol>
  <symbol id="ui-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></symbol>
  <symbol id="ui-minus" viewBox="0 0 24 24"><path d="M5 12h14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></symbol>
  <symbol id="ui-arrow" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="ui-check" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="mi-seal" viewBox="0 0 32 32">
    <g style="fill:var(--mi-a,#D71920);transform:translate(var(--mi-x,2px),var(--mi-y,2px))"><path d="M28.7 16L28.34 16.97L27.46 17.81L26.52 18.53L25.99 19.24L26 20.14L26.34 21.27L26.55 22.47L26.27 23.46L25.41 24.04L24.2 24.2L23.03 24.23L22.17 24.49L21.65 25.23L21.27 26.34L20.74 27.44L19.92 28.08L18.89 28.04L17.81 27.46L16.85 26.79L16 26.5L15.15 26.79L14.19 27.46L13.11 28.04L12.08 28.08L11.26 27.44L10.73 26.34L10.35 25.23L9.83 24.49L8.97 24.23L7.8 24.2L6.59 24.04L5.73 23.46L5.45 22.47L5.66 21.27L6 20.14L6.01 19.24L5.48 18.53L4.54 17.81L3.66 16.97L3.3 16L3.66 15.03L4.54 14.19L5.48 13.47L6.01 12.76L6 11.86L5.66 10.73L5.45 9.53L5.73 8.54L6.59 7.96L7.8 7.8L8.97 7.77L9.83 7.51L10.35 6.77L10.73 5.66L11.26 4.56L12.08 3.92L13.11 3.96L14.19 4.54L15.15 5.21L16 5.5L16.85 5.21L17.81 4.54L18.89 3.96L19.92 3.92L20.74 4.56L21.27 5.66L21.65 6.77L22.17 7.51L23.03 7.77L24.2 7.8L25.41 7.96L26.27 8.54L26.55 9.53L26.34 10.73L26 11.86L25.99 12.76L26.52 13.47L27.46 14.19L28.34 15.03L28.7 16Z"/></g>
    <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M28.7 16L28.34 16.97L27.46 17.81L26.52 18.53L25.99 19.24L26 20.14L26.34 21.27L26.55 22.47L26.27 23.46L25.41 24.04L24.2 24.2L23.03 24.23L22.17 24.49L21.65 25.23L21.27 26.34L20.74 27.44L19.92 28.08L18.89 28.04L17.81 27.46L16.85 26.79L16 26.5L15.15 26.79L14.19 27.46L13.11 28.04L12.08 28.08L11.26 27.44L10.73 26.34L10.35 25.23L9.83 24.49L8.97 24.23L7.8 24.2L6.59 24.04L5.73 23.46L5.45 22.47L5.66 21.27L6 20.14L6.01 19.24L5.48 18.53L4.54 17.81L3.66 16.97L3.3 16L3.66 15.03L4.54 14.19L5.48 13.47L6.01 12.76L6 11.86L5.66 10.73L5.45 9.53L5.73 8.54L6.59 7.96L7.8 7.8L8.97 7.77L9.83 7.51L10.35 6.77L10.73 5.66L11.26 4.56L12.08 3.92L13.11 3.96L14.19 4.54L15.15 5.21L16 5.5L16.85 5.21L17.81 4.54L18.89 3.96L19.92 3.92L20.74 4.56L21.27 5.66L21.65 6.77L22.17 7.51L23.03 7.77L24.2 7.8L25.41 7.96L26.27 8.54L26.55 9.53L26.34 10.73L26 11.86L25.99 12.76L26.52 13.47L27.46 14.19L28.34 15.03L28.7 16Z"/><circle cx="16" cy="16" r="7.4" stroke-dasharray="1.6 2.4"/><path d="M16 12.2c.3 2.6 1.2 3.5 3.8 3.8-2.6.3-3.5 1.2-3.8 3.8-.3-2.6-1.2-3.5-3.8-3.8 2.6-.3 3.5-1.2 3.8-3.8z"/></g>
  </symbol>
  <symbol id="mi-box" viewBox="0 0 32 32">
    <g style="fill:var(--mi-a,#D71920);transform:translate(var(--mi-x,2px),var(--mi-y,2px))"><path d="M4.5 12h23v13a2 2 0 0 1-2 2h-19a2 2 0 0 1-2-2z"/></g>
    <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12h23v13a2 2 0 0 1-2 2h-19a2 2 0 0 1-2-2z"/><path d="M4.5 12 8 5.5h16l3.5 6.5M16 5.5V12M12.5 17h7"/></g>
  </symbol>
  <symbol id="mi-cupcake" viewBox="0 0 32 32">
    <g style="fill:var(--mi-a,#D71920);transform:translate(var(--mi-x,2px),var(--mi-y,2px))"><path d="M8 17h16l-2.2 10.2a1.5 1.5 0 0 1-1.5 1.2h-8.6a1.5 1.5 0 0 1-1.5-1.2z"/></g>
    <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 17h16l-2.2 10.2a1.5 1.5 0 0 1-1.5 1.2h-8.6a1.5 1.5 0 0 1-1.5-1.2z"/><path d="M7 17a3.4 3.4 0 0 1 1.6-6.4 5 5 0 0 1 4.6-5.2A4.6 4.6 0 0 1 20 7.2a4.4 4.4 0 0 1 4.6 3.6A3.4 3.4 0 0 1 25 17M13 21l.6 4.4M19 21l-.6 4.4"/><path d="M16 5.4V3.5"/></g>
  </symbol>
  <symbol id="mi-pie" viewBox="0 0 32 32">
    <g style="fill:var(--mi-a,#D71920);transform:translate(var(--mi-x,2px),var(--mi-y,2px))"><path d="M5 22.5 26 9.5c1.2 2 1.9 4.4 1.9 6.9v4.6a1.5 1.5 0 0 1-1.5 1.5z"/></g>
    <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 22.5 26 9.5c1.2 2 1.9 4.4 1.9 6.9v4.6a1.5 1.5 0 0 1-1.5 1.5H5z"/><path d="M5 22.5v3a1.5 1.5 0 0 0 1.5 1.5h19.9a1.5 1.5 0 0 0 1.5-1.5v-3M13.5 17.5l1.3 1.6M19 14l1.3 1.6"/></g>
  </symbol>
  <symbol id="ui-star" viewBox="0 0 24 24"><path d="M12 3.2l2.55 5.36 5.86.78-4.29 4.07 1.07 5.82L12 16.42l-5.19 2.81 1.07-5.82-4.29-4.07 5.86-.78z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></symbol>
  <symbol id="ui-filter" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></g></symbol>
  <symbol id="ui-chev" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
</svg>`);
