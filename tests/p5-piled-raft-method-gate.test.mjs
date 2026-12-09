import test from 'node:test';
import assert from 'node:assert/strict';
import { solveEngineeringQuestion, engineeringExcelPayload } from '../src/engineering-router.js';
import { verifyPiledRaft10304 } from '../src/tcvn10304-advanced.js';
const solve=q=>solveEngineeringQuestion(q).result;
test('P5.8 dense sand applicability can reach verified method gate',()=>{const x=solve('móng bè-cọc nền cát chặt vừa loose_sand=0m site_consolidated=true large_group=true');assert.equal(x.ok,true);assert.equal(x.status,'VERIFIED_METHOD');assert.equal(x.eligible,true);assert.equal(x.numericalModelRequired,true);});
test('P5.8 cohesive soil requires IL<0.5 and E>8 MPa',()=>{const x=solve('móng bè-cọc đất sét IL=0.4 E=10MPa loose_sand=0m site_consolidated=true large_group=true');assert.equal(x.ok,true);assert.equal(x.eligible,true);});
test('P5.8 cohesive IL boundary rejects IL=0.5',()=>{const x=solve('móng bè-cọc đất sét IL=0.5 E=10MPa loose_sand=0m site_consolidated=true large_group=true');assert.equal(x.eligible,false);assert.match(x.reasons.join(' '),/I_L<0,5/);});
test('P5.8 cohesive E boundary rejects E=8 MPa',()=>{const x=solve('móng bè-cọc đất sét IL=0.4 E=8MPa loose_sand=0m site_consolidated=true large_group=true');assert.equal(x.eligible,false);assert.match(x.reasons.join(' '),/E>8/);});
test('P5.8 loose sand layer thicker than 1m prohibits combined piled raft',()=>{const x=solve('móng bè-cọc nền cát chặt loose_sand=1.2m site_consolidated=true large_group=true');assert.equal(x.eligible,false);assert.match(x.reasons.join(' '),/>1 m/);});
test('P5.8 unconsolidated construction site is prohibited',()=>{const x=solve('móng bè-cọc nền cát chặt loose_sand=0m site_consolidated=false large_group=true');assert.equal(x.eligible,false);assert.match(x.reasons.join(' '),/chưa kết thúc cố kết/);});
test('P5.8 rock-supported piles switch to pile-only mode',()=>{const x=solve('móng bè-cọc cọc tựa đá');assert.equal(x.mode,'PILE_ONLY_NO_RAFT_TRANSFER');assert.equal(x.eligible,false);});
test('P5.8 method-only result can never export Production workbook',()=>{const q='móng bè-cọc nền cát chặt loose_sand=0m site_consolidated=true large_group=true';const x=solve(q);assert.equal(x.methodOnly,true);assert.equal(x.productionNumeric,false);assert.equal(engineeringExcelPayload(q).canExport,false);});
test('P5.8 missing loose-sand declaration stays REVIEW',()=>{const x=verifyPiledRaft10304('móng bè-cọc đất sét IL=0.4 E=10MPa site_consolidated=true large_group=true');assert.equal(x.ok,false);assert.equal(x.status,'REVIEW');assert.match(x.missing.join(' '),/cát rời/);});
test('P5.8 undeclared consolidation is REVIEW and never eligible',()=>{const x=verifyPiledRaft10304('móng bè-cọc IL=0.4 E=10 MPa loose_sand=0.5 m large_group=true');assert.equal(x.ok,false);assert.equal(x.eligible,false);assert.match(x.missing.join(' '),/chưa khai báo trạng thái cố kết/);assert.equal(x.interactions.length,4);assert.ok(x.designChecks.includes('độ lún lệch'));});


const review=q=>{const x=verifyPiledRaft10304(q);assert.equal(x.status,'REVIEW');assert.equal(x.eligible,false);assert.equal(x.productionNumeric,false);return x;};
test('P5.8 hardening rejects negative loose-sand thickness',()=>review('móng bè-cọc nền cát chặt loose_sand=-0.1m site_consolidated=true large_group=true'));
test('P5.8 hardening rejects contradictory consolidation',()=>review('móng bè-cọc nền cát chặt loose_sand=0m site_consolidated=true large_group=true site_consolidated=false'));
test('P5.8 hardening does not classify negated rock support as pile-only',()=>review('móng bè-cọc cọc không tựa đá'));
test('P5.8 hardening rejects unsupported E unit',()=>review('móng bè-cọc đất sét IL=0.4 E=10Pa loose_sand=0m site_consolidated=true large_group=true'));
test('P5.8 hardening converts kPa to MPa',()=>{const x=verifyPiledRaft10304('móng bè-cọc đất sét IL=0.4 E=10000kPa loose_sand=0m site_consolidated=true large_group=true');assert.equal(x.eligible,true);assert.equal(x.inputs.E,10);assert.equal(x.productionNumeric,false);});
test('P5.8 hardening rejects unsupported thickness unit',()=>review('móng bè-cọc nền cát chặt loose_sand=50cm site_consolidated=true large_group=true'));
test('P5.8 hardening rejects contradictory thickness',()=>review('móng bè-cọc nền cát chặt loose_sand=0m loose_sand=2m site_consolidated=true large_group=true'));
test('P5.8 hardening permits exact 1m screening boundary',()=>{const x=verifyPiledRaft10304('móng bè-cọc nền cát chặt loose_sand=1m site_consolidated=true large_group=true');assert.equal(x.eligible,true);assert.equal(x.productionNumeric,false);});

const scopeBase='móng bè-cọc nền cát chặt loose_sand=0m site_consolidated=true';
test('P5.8 scope missing is REVIEW',()=>{const x=review(scopeBase);assert.match(x.missing.join(' '),/nhóm\/bãi cọc kích thước lớn/);});
test('P5.8 explicitly small group is ineligible',()=>{const x=verifyPiledRaft10304(scopeBase+' large_group=false');assert.equal(x.eligible,false);assert.match(x.reasons.join(' '),/ngoài phạm vi/);assert.equal(x.productionNumeric,false);});
test('P5.8 conflicting group scope is REVIEW',()=>review(scopeBase+' large_group=true large_group=false'));
test('P5.8 negated soil classification is REVIEW',()=>review('móng bè-cọc nền không phải cát chặt loose_sand=0m site_consolidated=true large_group=true'));
