/* Core curriculum builder — no DOM. Uses window.DFT_DATA (data.js), built from the PDF/JSON. */
(function (root) {
  'use strict';

  var SECTION_ICONS = { 1: '⚡', 2: '📦', 3: '🎨', 4: '⏱️', 5: '🔗', 6: '❓', 7: '💬', 8: '🌍', 9: '➕' };
  var GROUP_SIZE = 14;

  function base(s) {
    return String(s).split('').map(function (c) { return c.normalize('NFD')[0]; }).join('')
      .toLowerCase().replace(/[’‘`]/g, "'");
  }

  function lemmaOf(fr) {
    var s = String(fr).replace(/\([^)]*\)/g, '').split('/')[0].trim();
    var m = s.match(/^(?:le |la |les |un |une |se |l['’]|s['’])(.{2,})$/i);
    return (m ? m[1] : s).trim();
  }

  /* Irregular verb forms that can't be derived from the infinitive (accent-stripped). */
  var IRR = {
    etre: 'suis es est sommes etes sont etais etait etions etiez etaient ete serai sera serons serez seront sois soit soyons soyez',
    avoir: 'ai as a avons avez ont avais avait avaient eu aura auront aie',
    dire: 'dis dit disons dites disent disais disait',
    pouvoir: 'peux peut pouvons pouvez peuvent pouvais pouvait pu',
    voir: 'vois voit voyons voyez voient voyais voyait vu verra',
    savoir: 'sais sait savons savez savent savais savait su saura',
    vouloir: 'veux veut voulons voulez veulent voulais voulait voulu',
    venir: 'viens vient venons venez viennent venais venait venu viendra',
    falloir: 'faut fallait fallu faudra',
    tenir: 'tiens tient tenons tenez tiennent tenais tenait tenu',
    lire: 'lis lit lisons lisez lisent lisais lisait lu',
    mourir: 'meurs meurt mourons mourez meurent mort mourait',
    suivre: 'suis suit suivons suivez suivent suivais suivait suivi',
    dormir: 'dors dort dormons dormez dorment dormais dormait dormi',
    recevoir: 'recois recoit recevons recevez recoivent recevait recu',
    hair: 'hais hait haissons haissez haissent',
    revivre: 'revis revit revivons revivez revivent revecu',
    servir: 'sers sert servons servez servent servait servi',
    payer: 'paie paies paient paye payes payent payons payez payait paye',
    tuer: 'tue tues tuent tuons tuez tuait',
    oser: 'ose oses osent osons osez osait',
    valoir: 'vaux vaut valons valez valent valait valu vaudra',
    nier: 'nie nies nient nions niez niait',
    souvenir: 'souviens souvient souvenons souvenez souviennent souvenait souvenu souviendra',
    devenir: 'deviens devient devenons devenez deviennent devenait devenu devenue devenus devenues deviendra',
    revenir: 'reviens revient revenons revenez reviennent revenait revenu revenue revenus revenues reviendra',
    prevenir: 'previens previent prevenons prevenez previennent prevenait prevenu prevenue',
    soutenir: 'soutiens soutient soutenons soutenez soutiennent soutenait soutenu soutenue',
    obtenir: 'obtiens obtient obtenons obtenez obtiennent obtenait obtenu obtenue',
    surprendre: 'surprends surprend surprenons surpreniez surprennent surprenait surpris surprise',
    survivre: 'survis survit survivons survivez survivent survivait survecu',
    promettre: 'promets promet promettons promettez promettent promettait promis promise',
    naitre: 'nais nait naissons naissez naissent naissait ne nee nes nees naitra',
    agir: 'agis agit agissons agissez agissent agissait agi',
    unir: 'unis unit unissons unissez unissent unissait uni unie unis unies',
    dejeuner: 'dejeune dejeunes dejeunons dejeunez dejeunent dejeunait',
    diner: 'dine dines dinons dinez dinent dinait',
    devoir: 'dois doit devons devez doivent devait du',
    prendre: 'prends prend prenons prenez prennent prenait pris',
    boire: 'bois boit buvons buvez boivent buvait bu',
    croire: 'crois croit croyons croyez croient croyait cru',
    ecrire: 'ecris ecrit ecrivons ecrivez ecrivent ecrivait',
    vivre: 'vis vit vivons vivez vivent vivait vecu',
    partir: 'pars part partons partez partent partait parti',
    sortir: 'sors sort sortons sortez sortent sortait sorti',
    ouvrir: 'ouvre ouvres ouvrons ouvrez ouvrent ouvert',
    offrir: 'offre offres offrons offrez offrent offert',
    connaitre: 'connais connait connaissons connaissez connaissent connu',
    aller: 'vais vas va allons allez vont allait ira irai irons alle',
    faire: 'fais fait faisons faites font faisait ferai fera',
    conduire: 'conduis conduit conduisons conduisez conduisent conduit',
    plaire: 'plais plait plaisent plu',
    rire: 'ris rit rions riez rient ri',
    battre: 'bats bat battons battez battent battu',
    produire: 'produis produit produisons produisent',
    courir: 'cours court courons courez courent couru',
    asseoir: 'assieds assoit assois assied assis'
  };
  Object.keys(IRR).forEach(function (k) { IRR[k] = IRR[k].split(' '); });

  function tokenSearch(s, lem, isVerb) {
    var stem = isVerb ? lem.replace(/(oir|er|ir|re)$/, '') : lem;
    var stem2 = isVerb && stem.length >= 4 ? stem.slice(0, -1) : null;
    var forms = isVerb ? IRR[lem] : null;
    var re = /[a-zœæ]+/g, m;
    while ((m = re.exec(s))) {
      var t = m[0], at = [m.index, m.index + t.length];
      if (t === lem) return at;
      if (lem.length === 2 && t === lem + 's') return at;
      if (lem.length < 3) continue;
      if ((forms || (IRR[lem])) && (forms || IRR[lem]).indexOf(t) >= 0) return at;
      if (isVerb) {
        if (stem2 && t.indexOf(stem2) === 0 && t.length <= stem2.length + 5) return at;
        if (stem.length >= 3 && t.indexOf(stem) === 0 && t.length <= stem.length + 6) return at;
      } else {
        if (t.indexOf(lem) === 0 && t.length <= lem.length + 2) return at;
        if (lem === 'œil' && (t === 'yeux' || t === 'oeil')) return at;
        if (lem === 'vieux' && /^vieil/.test(t)) return at;
        if (lem === 'nouveau' && /^nouvel/.test(t)) return at;
        if (lem === 'faux' && /^fauss/.test(t)) return at;
        if (lem === 'fou' && /^foll?/.test(t)) return at;
        if (lem === 'doux' && /^douc/.test(t)) return at;
        if (lem.endsWith('eux') && t.indexOf(lem.slice(0, -1) + 'se') === 0) return at;
        if (lem.endsWith('if') && t.indexOf(lem.slice(0, -1) + 've') === 0) return at;
        if (lem.endsWith('eur') && t.indexOf(lem.slice(0, -1) + 'se') === 0) return at;
        if (lem.endsWith('al') && t === lem.slice(0, -2) + 'aux') return at;
      }
    }
    return null;
  }

  /* Returns [start,end] of the word's form inside a sentence, or null. */
  function findToken(sentence, w) {
    var s = base(sentence), lem = base(w.lemma);
    if (!lem) return null;
    if (/[\s'-]/.test(lem)) {
      var i = s.indexOf(lem);
      if (i >= 0) return [i, i + lem.length];
      if (/ que$/.test(lem)) {
        var elided = lem.slice(0, -1) + "'";
        var ei = s.indexOf(elided);
        if (ei >= 0) return [ei, ei + elided.length];
      }
      if (/ de$/.test(lem)) {
        var du = lem.slice(0, -2) + 'du ';
        var di = s.indexOf(du);
        if (di >= 0) return [di, di + du.length - 1];
        var dEl = lem.slice(0, -1) + "'";
        var dei = s.indexOf(dEl);
        if (dei >= 0) return [dei, dei + dEl.length];
      }
      var first = lem.split(/[\s'-]+/)[0];
      return first && first.length >= 4 ? tokenSearch(s, first, w.verb) : null;
    }
    var hit = tokenSearch(s, lem, w.verb);
    if (!hit && lem.length >= 2 && /e$/.test(lem)) {
      var el = lem.slice(0, -1) + "'";
      var posEl = s.indexOf(el);
      if (posEl >= 0 && (posEl === 0 || !/[a-zœæ]/.test(s[posEl - 1]))) return [posEl, posEl + el.length];
    }
    return hit;
  }

  function chunkSizes(n) {
    var k = Math.ceil(n / GROUP_SIZE), b = Math.floor(n / k), r = n % k, out = [];
    for (var i = 0; i < k; i++) out.push(b + (i < r ? 1 : 0));
    return out;
  }

  function pad(n, l) { n = String(n); while (n.length < l) n = '0' + n; return n; }

  function build(DATA) {
    var families = DATA.sections.map(function (s) {
      return { id: 'sec' + s[0], num: s[0], name: s[2], fr: s[1], icon: SECTION_ICONS[s[0]] || '📘', from: s[3], to: s[4] };
    });
    var famById = {};
    families.forEach(function (f) { famById[f.id] = f; });

    var words = [];
    DATA.entries.forEach(function (e) {
      var fam = famById['sec' + e[2]];
      var w = {
        id: 'w' + pad(e[0], 4), n: e[0], number: e[1], section: e[2], family: fam.id, page: e[3],
        fr: e[4], en: e[5], ar: e[6], ipa: e[7], pr: e[8],
        liaison: e[9] ? { letter: e[9][0], sound: e[9][1] } : null,
        pos: fam.name,
        examples: e[10].map(function (x) { return { fr: x[0], en: x[1], ar: x[2] }; })
      };
      w.lemma = lemmaOf(w.fr);
      w.verb = /^to\s/i.test(w.en);
      words.push(w);
    });

    var groups = [], paragraphs = [], gnum = 1;
    families.forEach(function (fam) {
      var secWords = words.filter(function (w) { return w.family === fam.id; });
      var sizes = chunkSizes(secWords.length), pos = 0;
      sizes.forEach(function (size, part) {
        var gw = secWords.slice(pos, pos + size); pos += size;
        var gid = 'g' + pad(gnum, 3);
        gw.forEach(function (w) { w.group = gid; });
        var range = gw[0].number + '–' + gw[gw.length - 1].number;
        var g = {
          id: gid, number: gnum, family: fam.id, familyName: fam.name,
          title: 'محور ' + gnum + ': ' + fam.name + (sizes.length > 1 ? ' — الجزء ' + (part + 1) + '/' + sizes.length : ''),
          subtitle: gw.length + ' كلمة • ' + fam.fr + ' • الكلمات ' + range,
          part: part + 1, parts: sizes.length, wordIds: gw.map(function (w) { return w.id; })
        };
        groups.push(g);

        var items = gw.map(function (w) {
          var pick = 0, tok = null;
          for (var i = 0; i < w.examples.length; i++) {
            var t = findToken(w.examples[i].fr, w);
            if (t) { pick = i; tok = t; break; }
          }
          var ex = w.examples[pick];
          return { wid: w.id, fr: ex.fr, en: ex.en, ar: ex.ar, tok: tok };
        });
        paragraphs.push({
          id: 'p-' + gid, groupId: gid, groupNumber: gnum, family: fam.id, familyName: fam.name,
          title: 'فقرة المحور ' + gnum + ': ' + fam.name + (sizes.length > 1 ? ' (' + (part + 1) + '/' + sizes.length + ')' : '') + ' — ' + gw.length + ' كلمة',
          subtitle: 'جمل حقيقية من القاموس لكل كلمة في المحور ' + gnum + ' — النطق والاختبار التفاعلي',
          items: items, words: gw,
          frText: items.map(function (i) { return i.fr; }).join(' '),
          enText: items.map(function (i) { return i.en; }).join(' '),
          arText: items.map(function (i) { return i.ar; }).join(' ')
        });
        gnum++;
      });
    });
    return { families: families, groups: groups, words: words, paragraphs: paragraphs };
  }

  var api = { build: build, findToken: findToken, lemmaOf: lemmaOf, base: base, IRR: IRR };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.DFT_CORE = api;
})(typeof window !== 'undefined' ? window : globalThis);
