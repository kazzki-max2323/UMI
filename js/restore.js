// 「ファイルからもどす」：ほかのしくみが記録を読む前に、入れかえる
try { const d = JSON.parse(sessionStorage.getItem('umi-in')); if (d) { sessionStorage.removeItem('umi-in'); for (const k of Object.keys(localStorage)) if (/^(umi-|beach-)/.test(k)) localStorage.removeItem(k); for (const k in d) localStorage.setItem(k, d[k]); } } catch { }
