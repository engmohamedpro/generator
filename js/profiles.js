/* Hand-written profiles for well-known players: their real positions, style and
   stand-out strengths or weaknesses. Matched by exact name and age (±1).
   Line: name | age | other positions | style | overall adjustment | attribute adjustments
   These are editorial judgements, not measured statistics. Edit freely. */
(function (root) {
  'use strict';
  const TEXT = `
Lamine Yamal|19|LW AM|Inside Forward|4|dribbling+8 vision+9 passing+8 crossing+7 firstTouch+5 agility+4 composure+5 decisions+4 strength-8 heading-8
Erling Haaland|26||Poacher|0|finishing+8 offTheBall+8 strength+9 pace+8 acceleration+4 heading+3 penalties+5 passing-6 vision-5 dribbling-5
Kylian Mbappé|27|LW RW|Advanced Forward|1|pace+10 acceleration+10 finishing+4 dribbling+7 offTheBall+5 penalties+3 heading-10 workRate-12 tackling-8
Michael Olise|24|AM LW|Inside Forward|0|dribbling+6 vision+9 passing+8 setPieces+12 crossing+7 longShots+6 firstTouch+5
Jude Bellingham|23|CM|Shadow Striker|2|stamina+8 strength+10 workRate+14 tackling+20 heading+14 dribbling+4 leadership+10 composure+6 aggression+14
Pedri|24|AM|Playmaker|2|passing+8 vision+7 firstTouch+9 dribbling+7 decisions+7 composure+7 agility+8 strength-8 heading-8 interceptions+8
Vitinha|26|CM|Deep-Lying Playmaker|1|passing+8 firstTouch+8 composure+8 stamina+8 dribbling+8 decisions+6 agility+9 strength-8 heading-10 jumping-8
João Neves|22|DM|Box-to-Box|0|tackling+10 interceptions+10 workRate+10 stamina+8 passing+5 heading+10 jumping+10 aggression+8
Khvicha Kvaratskhelia|25|RW|Dribbler|0|dribbling+8 workRate+14 stamina+5 finishing+3 longShots+4 agility+4 tackling+10
Vinicius Junior|26|ST|Dribbler|2|dribbling+9 pace+9 acceleration+9 agility+6 finishing+3 composure-2 aggression+10 heading-8
Declan Rice|27|DM|Box-to-Box|1|tackling+8 interceptions+10 positioning+6 stamina+10 strength+10 setPieces+14 leadership+10 passing+3
Elliot Anderson|24|CM|Box-to-Box|0|workRate+8 stamina+8 passing+4 dribbling+6 tackling+4
Enzo Fernández|25|DM|Playmaker|0|passing+8 vision+6 longShots+6 aggression+8 workRate+5 pace-4
Désiré Doué|21|LW AM|Dribbler|0|dribbling+8 agility+7 firstTouch+6 workRate+10 finishing+3
Bukayo Saka|25|LW RB|Inside Forward|1|dribbling+4 crossing+7 workRate+14 teamwork+10 setPieces+8 penalties+3 decisions+4
Julián Álvarez|26|AM LW|Pressing Forward|0|finishing+8 workRate+4 vision+8 passing+7 setPieces+12 penalties+3
Rayan Cherki|23|RW|Advanced Playmaker|0|dribbling+10 vision+9 passing+6 firstTouch+8 workRate-8 stamina-4
Cole Palmer|24|RW CM|Advanced Playmaker|0|composure+10 penalties+16 vision+6 passing+5 finishing+7 firstTouch+5 pace-5 strength-3
William Saliba|25|RB|Cover Defender|2|marking+6 positioning+5 composure+8 strength+7 pace+6 tackling+3
Pau Cubarsí|19|RB|Ball-Playing Defender|0|passing+12 vision+10 composure+10 decisions+8 positioning+5 strength-4
Dominik Szoboszlai|26|RM AM RB|Box-to-Box|0|longShots+14 setPieces+16 stamina+10 workRate+8 pace+8 crossing+8
Arda Güler|21|CM RW|Advanced Playmaker|0|vision+9 passing+7 firstTouch+8 setPieces+12 longShots+10 strength-10 pace-5
Ousmane Dembélé|29|RW LW|False Nine|2|dribbling+9 pace+6 acceleration+7 workRate+12 finishing+3 crossing+10 heading-10
Moisés Caicedo|25|CM RB|Ball Winner|1|tackling+8 interceptions+9 stamina+7 strength+6
Alexander Isak|27|LW|Advanced Forward|1|finishing+5 dribbling+9 firstTouch+6 pace+6 composure+5 strength-6
Federico Valverde|28|RM RB DM|Box-to-Box|1|stamina+14 workRate+14 pace+10 longShots+14 strength+5 teamwork+10 leadership+8
Florian Wirtz|23|CM LW|Advanced Playmaker|0|dribbling+7 vision+8 passing+6 firstTouch+7 workRate+10 agility+5 strength-6
Lautaro Martínez|29|AM|Complete Forward|2|finishing+6 offTheBall+6 aggression+12 workRate+10 heading+7 strength+5 leadership+12
Martin Ødegaard|27|CM|Advanced Playmaker|1|vision+10 passing+9 firstTouch+7 leadership+14 workRate+14 heading-8 strength-6
Jamal Musiala|23|CM LW|Dribbling Ten|1|dribbling+12 agility+9 firstTouch+7 finishing+4
Nuno Mendes|24|LM LW|Wing-Back|2|pace+9 acceleration+8 tackling+6 dribbling+8 stamina+6
Achraf Hakimi|28|RM RW|Wing-Back|0|pace+10 acceleration+9 stamina+8 finishing+8 dribbling+6 crossing+5 setPieces+10 marking-4
Gabriel|28|LB|Stopper|1|marking+6 heading+10 jumping+8 strength+8 aggression+6 leadership+6
Bruno Guimarães|29|DM|Playmaker|1|passing+4 tackling+10 aggression+14 composure+5 strength+8
Dayot Upamecano|28|RB|Cover Defender|0|strength+9 pace+8 passing+5 decisions-4
Rodri|30|CM|Deep-Lying Playmaker|4|passing+6 decisions+10 positioning+10 composure+8 strength+10 tackling+7 heading+6 leadership+10 pace-6
Harry Kane|33|AM|Complete Forward|3|finishing+8 passing+12 vision+14 longShots+11 penalties+12 composure+8 leadership+12 pace-6 acceleration-6
Mohamed Salah|34|ST|Inside Forward|3|finishing+6 offTheBall+8 composure+5 penalties+6 pace+6 acceleration+5 stamina+8 vision+6 passing+4 leadership+8 heading-6
Lionel Messi|39|AM ST|Advanced Playmaker|1|dribbling+10 vision+12 passing+10 firstTouch+11 setPieces+16 finishing+7 composure+7 longShots+9 workRate-18 tackling-10 stamina-6 heading-10 pace+3
Cristiano Ronaldo|41|LW|Poacher|0|finishing+9 offTheBall+10 heading+14 jumping+18 penalties+14 composure+8 longShots+8 leadership+12 workRate-14 strength+6 pace+4
Neymar|34|LW CM|Advanced Playmaker|0|dribbling+11 vision+9 passing+6 setPieces+14 penalties+12 firstTouch+9 stamina-10 workRate-10 strength-6
Kevin De Bruyne|35|CM|Advanced Playmaker|1|passing+11 vision+12 crossing+16 setPieces+12 longShots+11 decisions+6 pace-6 stamina-5
Luka Modrić|41|DM AM|Playmaker|3|passing+9 vision+10 firstTouch+10 composure+9 decisions+9 leadership+12 pace-3 strength-8
Robert Lewandowski|38||Complete Forward|0|finishing+10 offTheBall+10 heading+7 penalties+14 composure+9 strength+6 pace-4
Joshua Kimmich|31|RB CM|Deep-Lying Playmaker|3|passing+10 vision+8 crossing+20 setPieces+16 workRate+12 leadership+14 pace-3 heading-4
Trent Alexander-Arnold|28|RM CM|Inverted Full-Back|1|passing+12 vision+14 crossing+14 setPieces+16 longShots+12 marking-8 tackling-5 positioning-6
Reece James|26|RM DM|Wing-Back|1|crossing+10 strength+10 passing+6 setPieces+12
Virgil van Dijk|35||Cover Defender|2|marking+7 positioning+7 heading+11 jumping+8 strength+10 composure+9 leadership+16 passing+6 pace+3
Rúben Dias|29||Stopper|2|marking+6 positioning+7 leadership+16 composure+5 strength+6
Alessandro Bastoni|27|LB|Ball-Playing Defender|2|passing+10 crossing+22 vision+6 marking+4
Antonio Rüdiger|33|RB|Stopper|1|pace+10 strength+10 aggression+14 heading+6 marking+4 composure-5
Lisandro Martínez|28|LB DM|Ball-Playing Defender|1|aggression+16 tackling+6 passing+5 jumping+8 strength+3
Cristian Romero|28||Stopper|2|tackling+7 aggression+18 interceptions+6 leadership+8 composure-4
Marc Cucurella|28|LM CB|Inverted Full-Back|1|workRate+14 stamina+10 tackling+5 aggression+10
Alphonso Davies|26|LM LW|Wing-Back|0|pace+13 acceleration+13 dribbling+9 positioning-5
Theo Hernández|29|LM|Wing-Back|0|pace+10 strength+8 finishing+8 positioning-5
Jules Koundé|28|CB|Defensive Full-Back|2|pace+7 jumping+10 marking+4 composure+4
Federico Dimarco|29|LM|Wing-Back|2|crossing+16 setPieces+18 longShots+14 passing+5
Phil Foden|26|RW LW CM|Dribbling Ten|1|dribbling+4 firstTouch+8 longShots+10 finishing+4 workRate+8
Raphinha|29|LW RW AM|Pressing Forward|2|workRate+8 stamina+10 dribbling+8 crossing+22 setPieces+24 pace+7 finishing+2
Luis Díaz|29|ST|Dribbler|0|workRate+16 pace+4 dribbling+3 stamina+6 finishing+4
Rodrygo|25|LW ST|Dribbler|1|dribbling+4 finishing+5 composure+5
Rafael Leão|27|ST|Dribbler|0|pace+10 strength+10 dribbling+5 workRate-14 decisions-5
Nico Williams|24|RW|Traditional Winger|1|pace+8 acceleration+8 dribbling+7
Jérémy Doku|24|RW|Dribbler|0|dribbling+9 acceleration+10 pace+6 finishing-7
Marcus Rashford|29|ST|Inside Forward|0|pace+8 finishing+5 longShots+5 setPieces+10 workRate-6
Christian Pulisic|28|LW AM|Inside Forward|1|dribbling+4 finishing+5 workRate+8
Heung-min Son|34|ST|Inside Forward|1|finishing+11 longShots+12 pace+8 workRate+10 leadership+12
Sadio Mané|34|ST|Pressing Winger|0|finishing+5 heading+10 pace+5 aggression+6
Riyad Mahrez|35|AM|Inside Forward|0|dribbling+9 firstTouch+11 setPieces+10 vision+5 pace-4 workRate-10
Antoine Griezmann|35|ST CM|False Nine|1|vision+6 passing+4 setPieces+12 workRate+14 decisions+9 tackling+16
Bruno Fernandes|32|CM|Advanced Playmaker|3|passing+8 vision+11 longShots+10 setPieces+14 penalties+14 leadership+14 workRate+14 stamina+12 composure-2
Bernardo Silva|32|CM RW|Playmaker|2|dribbling+7 workRate+16 stamina+14 firstTouch+8 decisions+6 teamwork+10 strength-8
Casemiro|34|CB|Ball Winner|1|tackling+7 heading+16 strength+9 aggression+12 leadership+12 pace-6
N'Golo Kanté|35|CM|Ball Winner|2|stamina+16 workRate+14 interceptions+12 tackling+9 agility+8 heading-10 aggression-5
Aurélien Tchouaméni|26|CB|Anchor|1|strength+7 interceptions+6 longShots+10
Eduardo Camavinga|24|DM LB|Ball Winner|0|dribbling+10 agility+8 tackling+4
Nicolò Barella|29|DM AM|Box-to-Box|2|workRate+12 stamina+10 passing+5 aggression+8 heading-6
Scott McTominay|29|DM ST|Box-to-Box|1|offTheBall+14 finishing+12 heading+16 strength+8
Alexis Mac Allister|27|DM AM|Playmaker|1|tackling+9 composure+8 decisions+7 setPieces+4 workRate+10
Ryan Gravenberch|24|CM|Anchor|1|dribbling+14 strength+5 interceptions+5
Dani Olmo|28|CM LW|Shadow Striker|1|firstTouch+8 dribbling+6 vision+5
Fermín López|23|CM LW|Shadow Striker|0|offTheBall+8 finishing+6 workRate+12 longShots+8
Xavi Simons|23|LW CM|Dribbling Ten|0|dribbling+4 workRate+6
Kai Havertz|27|AM|False Nine|0|heading+14 offTheBall+8 workRate+12 stamina+8
Viktor Gyökeres|28||Advanced Forward|0|strength+13 pace+6 finishing+5 stamina+8 firstTouch-5
Victor Osimhen|27||Advanced Forward|1|jumping+16 heading+10 pace+8 aggression+12 workRate+10 passing-6
Serhou Guirassy|30||Complete Forward|1|finishing+7 heading+9 strength+6
Omar Marmoush|27|LW AM|Advanced Forward|0|pace+9 acceleration+8 dribbling+6 setPieces+14 longShots+9 heading-6
Ademola Lookman|29|ST RW|Inside Forward|0|dribbling+7 finishing+5 acceleration+5
Bryan Mbeumo|27|ST|Inside Forward|0|workRate+14 finishing+4 pace+6 penalties+10 crossing+10
Emam Ashour|28|AM DM|Box-to-Box|2|longShots+10 passing+4 aggression+10 workRate+6 penalties+6
Zizo|30|RB AM|Traditional Winger|3|crossing+8 setPieces+16 penalties+12 stamina+10 workRate+10
Trezeguet|32|RW ST|Pressing Winger|2|workRate+6 finishing+5
Mostafa Mohamed|29||Target Man|2|heading+4 workRate+8
Marwan Ateya|28|CM|Anchor|1|passing+5 positioning+5
Mohamed Hany|30|CB|Defensive Full-Back|1|
Ahmed Fatouh|28|LM|Wing-Back|1|crossing+7 dribbling+6
Thibaut Courtois|34||Shot Stopper|4|reflexes+6 oneOnOnes+5 aerialCommand+5 gkPositioning+4 composure+6
Alisson|34||Sweeper Keeper|3|oneOnOnes+9 composure+8 gkPositioning+4 distribution+8
Manuel Neuer|40||Sweeper Keeper|1|sweeping+13 distribution+14 leadership+14 gkPositioning+4
Jan Oblak|33||Shot Stopper|3|reflexes+4 gkPositioning+6 handling+4 sweeping-6
Mike Maignan|31||Sweeper Keeper|3|reflexes+4 distribution+10 leadership+8
Gianluigi Donnarumma|27||Shot Stopper|3|reflexes+8 oneOnOnes+5 distribution-10 composure+4
David Raya|31||Sweeper Keeper|3|distribution+10 aerialCommand+6 handling+3
Ederson|33||Sweeper Keeper|2|distribution+22 passing+22 sweeping+4
Emiliano Martínez|34||Commanding Keeper|2|oneOnOnes+5 composure+8 leadership+10 aggression+14
Marc-André ter Stegen|34||Sweeper Keeper|2|distribution+16 passing+18
Yassine Bounou|35||All-Round Keeper|2|oneOnOnes+5 reflexes+3 composure+8
Joan García|25||Shot Stopper|0|reflexes+6
Diogo Costa|27||All-Round Keeper|1|distribution+10 oneOnOnes+4
Gregor Kobel|28||Shot Stopper|1|reflexes+5
Mohamed El Shenawy|37||Commanding Keeper|3|leadership+16 reflexes+3 gkPositioning+4
Oufa Shobeir|26||All-Round Keeper|1|reflexes+3
`;
  function parse(text) {
    const map = new Map();
    for (const line of text.trim().split('\n')) {
      const [name, age, alt, role, ovr, mods] = line.split('|');
      const d = {};
      for (const m of (mods || '').trim().split(/\s+/).filter(Boolean)) {
        const x = /^([A-Za-z]+)([+-]\d+)$/.exec(m);
        if (!x) throw new Error('Bad adjustment "' + m + '" for ' + name);
        d[x[1]] = Number(x[2]);
      }
      const p = { age: Number(age), alt: alt.split(' ').filter(Boolean), role, ovr: Number(ovr), d };
      (map.get(name) || map.set(name, []).get(name)).push(p);
    }
    return map;
  }
  const api = { parse, profiles: parse(TEXT) };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Profiles = api;
})(typeof self !== 'undefined' ? self : this);
