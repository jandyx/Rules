/*
Gemini 可用性检测
经 policy（默认 Gemini 策略组）请求 cloudflare.com/cdn-cgi/trace 取出口地区，
与 Gemini 不支持的地区比对。Google 自己的地区判定可能与 Cloudflare 不同，结果仅供参考。
*/

let url = "https://cloudflare.com/cdn-cgi/trace";
let blocked = ["CN", "HK", "MO", "RU", "BY", "IR", "KP", "SY", "CU"];

let titlediy, icon, iconerr, iconColor, iconerrColor, policy = "Gemini";
if (typeof $argument !== 'undefined') {
  const args = $argument.split('&');
  for (const arg of args) {
    const [key, value] = arg.split('=');
    if (key === 'title') titlediy = value;
    if (key === 'icon') icon = value;
    if (key === 'iconerr') iconerr = value;
    if (key === 'icon-color') iconColor = value;
    if (key === 'iconerr-color') iconerrColor = value;
    if (key === 'policy') policy = value;
  }
}

$httpClient.get({ url: url, policy: policy }, function(error, response, data) {
  let cf = {};
  (data || "").split("\n").forEach(line => {
    let [key, value] = line.split("=");
    cf[key] = value;
  });
  if (error || !cf.loc) {
    $done({
      title: titlediy || 'Gemini',
      content: "检测失败 ⚠️",
      icon: iconerr || "xmark.seal.fill",
      "icon-color": iconerrColor || "#D65C51"
    });
    return;
  }

  let ok = blocked.indexOf(cf.loc) === -1;
  $done({
    title: titlediy || 'Gemini',
    content: `${ok ? "支持" : "不支持"} | 地区: ${getCountryFlagEmoji(cf.loc)} ${cf.loc}`,
    icon: ok ? (icon || "sparkle") : (iconerr || "xmark.seal.fill"),
    'icon-color': ok ? (iconColor || "#4285F4") : (iconerrColor || "#D65C51")
  });
});

function getCountryFlagEmoji(countryCode) {
  if (countryCode.toUpperCase() == 'TW') countryCode = 'CN';
  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map(char => 127397 + char.charCodeAt());
  return String.fromCodePoint(...codePoints);
}
