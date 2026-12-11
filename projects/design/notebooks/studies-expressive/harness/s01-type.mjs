// Study 01: the display face. Science Gothic across its axes, against TikTok Sans wide and Mozilla Headline.
export default {
  imports: ["https://fonts.googleapis.com/css2?family=TikTok+Sans:opsz,wdth,wght@12..36,75..150,300..900&family=Mozilla+Headline:wdth,wght@75..100,200..700&display=block"],
  variants: [
    { id: "01a", note: "Science Gothic wdth 100 wght 700 (the specimen's pick)", vars: {} },
    { id: "01b", note: "Science Gothic wdth 75 wght 700: condensed, keeps titles short", vars: { "display-fvs": "'wdth' 75" } },
    { id: "01c", note: "Science Gothic wdth 60 wght 800, tight", vars: { "display-fvs": "'wdth' 60", "display-w": "800", "display-track": "0.005em" } },
    { id: "01d", note: "Science Gothic wdth 125 wght 600: wide and calm", vars: { "display-fvs": "'wdth' 125", "display-w": "600", "title-size": "26px" } },
    { id: "01e", note: "Science Gothic wdth 85 wght 700, contrast CTRS 100", vars: { "display-fvs": "'wdth' 85, 'CTRS' 100" } },
    { id: "01f", note: "TikTok Sans wdth 125 wght 800 opsz 36", vars: { "font-display": "'TikTok Sans'", "display-fvs": "'wdth' 125, 'opsz' 36", "display-w": "800", "display-track": "-0.01em" } },
    { id: "01g", note: "TikTok Sans wdth 100 wght 700 + TikTok text (one family)", vars: { "font-display": "'TikTok Sans'", "display-fvs": "'wdth' 112, 'opsz' 36", "display-w": "750", "font-text": "'TikTok Sans'" } },
    { id: "01h", note: "Mozilla Headline wdth 80 wght 700", vars: { "font-display": "'Mozilla Headline'", "display-fvs": "'wdth' 80", "display-w": "700", "title-size": "32px" } },
  ],
};
