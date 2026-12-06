"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod3) => __copyProps(__defProp({}, "__esModule", { value: true }), mod3);

// src/index.js
var index_exports = {};
__export(index_exports, {
  ATOMIC_PER_XNA: () => ATOMIC_PER_XNA,
  BN254_SCALAR_FIELD: () => BN254_SCALAR_FIELD,
  C6WorkerClient: () => C7WorkerClient,
  C7Account: () => C7Account,
  C7Error: () => C7Error,
  C7MemoryStore: () => C7MemoryStore,
  C7PoolState: () => C7PoolState,
  C7WalletIdentity: () => C7WalletIdentity,
  C7WorkerClient: () => C7WorkerClient,
  C7_BIRTH_MARGIN: () => C7_BIRTH_MARGIN,
  C7_CHUNK_RECORDS_BYTES: () => C7_CHUNK_RECORDS_BYTES,
  C7_CHUNK_STATE_BYTES: () => C7_CHUNK_STATE_BYTES,
  C7_COMPACT_RECORD_BYTES: () => C7_COMPACT_RECORD_BYTES,
  C7_DERIVATION: () => C7_DERIVATION,
  C7_PROFILE: () => C7_PROFILE,
  C7_RECORD_BYTES: () => C7_RECORD_BYTES,
  IndexedDbJournalStore: () => IndexedDbJournalStore,
  IndexedDbSponsorStore: () => IndexedDbJournalStore,
  LEGACY_P2PKH: () => LEGACY_P2PKH,
  MAX_ARTIFACT_BYTES: () => MAX_ARTIFACT_BYTES,
  MAX_ATOMIC: () => MAX_ATOMIC,
  MAX_C7_POOL_CHUNK_BYTES: () => MAX_C7_POOL_CHUNK_BYTES,
  NZK_ARGON2ID: () => NZK_ARGON2ID,
  NZK_DEFAULT_GAP: () => NZK_DEFAULT_GAP,
  NZK_DERIVATION: () => NZK_DERIVATION,
  NZK_FAMILIES: () => NZK_FAMILIES,
  NZK_HRP: () => NZK_HRP,
  NZK_MAX_GAP: () => NZK_MAX_GAP,
  POOL_FORMS: () => POOL_FORMS,
  POOL_MIN_RELAY_FEE_PER_KVB: () => POOL_MIN_RELAY_FEE_PER_KVB,
  POOL_READ_RPC_METHODS: () => POOL_READ_RPC_METHODS,
  RESET_TESTNET_GENESIS: () => RESET_TESTNET_GENESIS,
  WORK_WEIGHT_PER_POSEIDON_PERMUTATION: () => WORK_WEIGHT_PER_POSEIDON_PERMUTATION,
  admitTransaction: () => admitTransaction,
  assertPoolChain: () => assertPoolChain,
  assertPoolFee: () => assertPoolFee,
  bech32mDecode: () => bech32mDecode,
  bech32mEncode: () => bech32mEncode,
  buildC6Transaction: () => buildC7Transaction,
  buildC7Transaction: () => buildC7Transaction,
  c7CompactRecord: () => c7CompactRecord,
  c7Context: () => c7Context,
  c7InstanceTag: () => c7InstanceTag,
  c7Intent: () => c7Intent,
  c7PoolChunkFiles: () => c7PoolChunkFiles,
  c7PoolDomain: () => c7PoolDomain,
  c7PoolDownloadEstimate: () => c7PoolDownloadEstimate,
  c7ViewTagMatches: () => c7ViewTagMatches,
  c7WalletBirth: () => c7WalletBirth,
  c7XnaAssetId: () => c7XnaAssetId,
  checkPoolCoin: () => checkPoolCoin,
  confirmedPoolCoins: () => confirmedPoolCoins,
  createC6JoinWallet: () => createC7JoinWallet,
  createC6OperationWallet: () => createC7OperationWallet,
  createC7JoinWallet: () => createC7JoinWallet,
  createC7OperationWallet: () => createC7OperationWallet,
  createC7ViewTagPool: () => createC7ViewTagPool,
  createWalletServiceRpc: () => createWalletServiceRpc,
  decodeC7Address: () => decodeC7Address,
  decodeField: () => decodeField,
  decodeNote: () => decodeNote,
  deriveNullifierKey: () => deriveNullifierKey,
  deriveOwner: () => deriveOwner,
  deriveZkRoot: () => deriveZkRoot,
  describeReceiving: () => describeReceiving,
  encodeC7Address: () => encodeC7Address,
  encodeField: () => encodeField,
  encodeNote: () => encodeNote,
  formatXna: () => formatXna,
  inspectFundingTransaction: () => inspectFundingTransaction,
  isC7Descriptor: () => isC7Descriptor,
  isPoolReadRpc: () => isPoolReadRpc,
  loadVerifiedArtifact: () => loadVerifiedArtifact,
  noteCommitment: () => noteCommitment,
  noteNullifier: () => noteNullifier,
  openVault: () => openVault,
  parseXna: () => parseXna,
  poolPoseidonWork: () => poolPoseidonWork,
  poolRequiredFee: () => poolRequiredFee,
  poolVirtualSize: () => poolVirtualSize,
  poseidonBytes: () => poseidonBytes,
  poseidonPermutation: () => poseidonPermutation,
  publicationStatus: () => publicationStatus,
  publishTransaction: () => publishTransaction,
  readC6Packet: () => readC7Packet,
  readC7Packet: () => readC7Packet,
  recheckInputs: () => recheckInputs,
  rpcAmountToSatoshis: () => rpcAmountToSatoshis,
  scanC6Pool: () => scanC7Pool,
  scanC7Pool: () => scanC7Pool,
  sealC7Note: () => sealC7Note,
  sealVault: () => sealVault,
  serveC7ViewTags: () => serveC7ViewTags,
  startC6PoolWorker: () => startC7PoolWorker,
  startC7PoolWorker: () => startC7PoolWorker,
  validateC7Deployment: () => validateC7Deployment,
  walletSeedFromMnemonic: () => walletSeedFromMnemonic,
  withdrawalScript: () => withdrawalScript
});
module.exports = __toCommonJS(index_exports);

// src/shared.js
var RESET_TESTNET_GENESIS = "000000c710413a4265a996d30c86043aedef6a563900f1bc43fea61d5b2dc77d";

// src/poseidon-constants.js
var POSEIDON_RC = [
  6745197990210204598374042828761989596302876299545964402857411729872131034734n,
  426281677759936592021316809065178817848084678679510574715894138690250139748n,
  4014188762916583598888942667424965430287497824629657219807941460227372577781n,
  21328925083209914769191926116470334003273872494252651254811226518870906634704n,
  19525217621804205041825319248827370085205895195618474548469181956339322154226n,
  1402547928439424661186498190603111095981986484908825517071607587179649375482n,
  18320863691943690091503704046057443633081959680694199244583676572077409194605n,
  17709820605501892134371743295301255810542620360751268064484461849423726103416n,
  15970119011175710804034336110979394557344217932580634635707518729185096681010n,
  9818625905832534778628436765635714771300533913823445439412501514317783880744n,
  6235167673500273618358172865171408902079591030551453531218774338170981503478n,
  12575685815457815780909564540589853169226710664203625668068862277336357031324n,
  7381963244739421891665696965695211188125933529845348367882277882370864309593n,
  14214782117460029685087903971105962785460806586237411939435376993762368956406n,
  13382692957873425730537487257409819532582973556007555550953772737680185788165n,
  2203881792421502412097043743980777162333765109810562102330023625047867378813n,
  2916799379096386059941979057020673941967403377243798575982519638429287573544n,
  4341714036313630002881786446132415875360643644216758539961571543427269293497n,
  2340590164268886572738332390117165591168622939528604352383836760095320678310n,
  5222233506067684445011741833180208249846813936652202885155168684515636170204n,
  7963328565263035669460582454204125526132426321764384712313576357234706922961n,
  1394121618978136816716817287892553782094854454366447781505650417569234586889n,
  20251767894547536128245030306810919879363877532719496013176573522769484883301n,
  141695147295366035069589946372747683366709960920818122842195372849143476473n,
  15919677773886738212551540894030218900525794162097204800782557234189587084981n,
  2616624285043480955310772600732442182691089413248613225596630696960447611520n,
  4740655602437503003625476760295930165628853341577914460831224100471301981787n,
  19201590924623513311141753466125212569043677014481753075022686585593991810752n,
  12116486795864712158501385780203500958268173542001460756053597574143933465696n,
  8481222075475748672358154589993007112877289817336436741649507712124418867136n,
  5181207870440376967537721398591028675236553829547043817076573656878024336014n,
  1576305643467537308202593927724028147293702201461402534316403041563704263752n,
  2555752030748925341265856133642532487884589978209403118872788051695546807407n,
  18840924862590752659304250828416640310422888056457367520753407434927494649454n,
  14593453114436356872569019099482380600010961031449147888385564231161572479535n,
  20826991704411880672028799007667199259549645488279985687894219600551387252871n,
  9159011389589751902277217485643457078922343616356921337993871236707687166408n,
  5605846325255071220412087261490782205304876403716989785167758520729893194481n,
  1148784255964739709393622058074925404369763692117037208398835319441214134867n,
  20945896491956417459309978192328611958993484165135279604807006821513499894540n,
  229312996389666104692157009189660162223783309871515463857687414818018508814n,
  21184391300727296923488439338697060571987191396173649012875080956309403646776n,
  21853424399738097885762888601689700621597911601971608617330124755808946442758n,
  12776298811140222029408960445729157525018582422120161448937390282915768616621n,
  7556638921712565671493830639474905252516049452878366640087648712509680826732n,
  19042212131548710076857572964084011858520620377048961573689299061399932349935n,
  12871359356889933725034558434803294882039795794349132643274844130484166679697n,
  3313271555224009399457959221795880655466141771467177849716499564904543504032n,
  15080780006046305940429266707255063673138269243146576829483541808378091931472n,
  21300668809180077730195066774916591829321297484129506780637389508430384679582n,
  20480395468049323836126447690964858840772494303543046543729776750771407319822n,
  10034492246236387932307199011778078115444704411143703430822959320969550003883n,
  19584962776865783763416938001503258436032522042569001300175637333222729790225n,
  20155726818439649091211122042505326538030503429443841583127932647435472711802n,
  13313554736139368941495919643765094930693458639277286513236143495391474916777n,
  14606609055603079181113315307204024259649959674048912770003912154260692161833n,
  5563317320536360357019805881367133322562055054443943486481491020841431450882n,
  10535419877021741166931390532371024954143141727751832596925779759801808223060n,
  12025323200952647772051708095132262602424463606315130667435888188024371598063n,
  2906495834492762782415522961458044920178260121151056598901462871824771097354n,
  19131970618309428864375891649512521128588657129006772405220584460225143887876n,
  8896386073442729425831367074375892129571226824899294414632856215758860965449n,
  7748212315898910829925509969895667732958278025359537472413515465768989125274n,
  422974903473869924285294686399247660575841594104291551918957116218939002865n,
  6398251826151191010634405259351528880538837895394722626439957170031528482771n,
  18978082967849498068717608127246258727629855559346799025101476822814831852169n,
  19150742296744826773994641927898928595714611370355487304294875666791554590142n,
  12896891575271590393203506752066427004153880610948642373943666975402674068209n,
  9546270356416926575977159110423162512143435321217584886616658624852959369669n,
  2159256158967802519099187112783460402410585039950369442740637803310736339200n,
  8911064487437952102278704807713767893452045491852457406400757953039127292263n,
  745203718271072817124702263707270113474103371777640557877379939715613501668n,
  19313999467876585876087962875809436559985619524211587308123441305315685710594n,
  13254105126478921521101199309550428567648131468564858698707378705299481802310n,
  1842081783060652110083740461228060164332599013503094142244413855982571335453n,
  9630707582521938235113899367442877106957117302212260601089037887382200262598n,
  5066637850921463603001689152130702510691309665971848984551789224031532240292n,
  4222575506342961001052323857466868245596202202118237252286417317084494678062n,
  2919565560395273474653456663643621058897649501626354982855207508310069954086n,
  6828792324689892364977311977277548750189770865063718432946006481461319858171n,
  2245543836264212411244499299744964607957732316191654500700776604707526766099n,
  19602444885919216544870739287153239096493385668743835386720501338355679311704n,
  8239538512351936341605373169291864076963368674911219628966947078336484944367n,
  15053013456316196458870481299866861595818749671771356646798978105863499965417n,
  7173615418515925804810790963571435428017065786053377450925733428353831789901n,
  8239211677777829016346247446855147819062679124993100113886842075069166957042n,
  15330855478780269194281285878526984092296288422420009233557393252489043181621n,
  10014883178425964324400942419088813432808659204697623248101862794157084619079n,
  14014440630268834826103915635277409547403899966106389064645466381170788813506n,
  3580284508947993352601712737893796312152276667249521401778537893620670305946n,
  2559754020964039399020874042785294258009596917335212876725104742182177996988n,
  14898657953331064524657146359621913343900897440154577299309964768812788279359n,
  2094037260225570753385567402013028115218264157081728958845544426054943497065n,
  18051086536715129874440142649831636862614413764019212222493256578581754875930n,
  21680659279808524976004872421382255670910633119979692059689680820959727969489n,
  13950668739013333802529221454188102772764935019081479852094403697438884885176n,
  9703845704528288130475698300068368924202959408694460208903346143576482802458n,
  12064310080154762977097567536495874701200266107682637369509532768346427148165n,
  16970760937630487134309762150133050221647250855182482010338640862111040175223n,
  9790997389841527686594908620011261506072956332346095631818178387333642218087n,
  16314772317774781682315680698375079500119933343877658265473913556101283387175n,
  82044870826814863425230825851780076663078706675282523830353041968943811739n,
  21696416499108261787701615667919260888528264686979598953977501999747075085778n,
  327771579314982889069767086599893095509690747425186236545716715062234528958n,
  4606746338794869835346679399457321301521448510419912225455957310754258695442n,
  64499140292086295251085369317820027058256893294990556166497635237544139149n,
  10455028514626281809317431738697215395754892241565963900707779591201786416553n,
  10421411526406559029881814534127830959833724368842872558146891658647152404488n,
  18848084335930758908929996602136129516563864917028006334090900573158639401697n,
  13844582069112758573505569452838731733665881813247931940917033313637916625267n,
  13488838454403536473492810836925746129625931018303120152441617863324950564617n,
  15742141787658576773362201234656079648895020623294182888893044264221895077688n,
  6756884846734501741323584200608866954194124526254904154220230538416015199997n,
  7860026400080412708388991924996537435137213401947704476935669541906823414404n,
  7871040688194276447149361970364037034145427598711982334898258974993423182255n,
  20758972836260983284101736686981180669442461217558708348216227791678564394086n,
  21723241881201839361054939276225528403036494340235482225557493179929400043949n,
  19428469330241922173653014973246050805326196062205770999171646238586440011910n,
  7969200143746252148180468265998213908636952110398450526104077406933642389443n,
  10950417916542216146808986264475443189195561844878185034086477052349738113024n,
  18149233917533571579549129116652755182249709970669448788972210488823719849654n,
  3729796741814967444466779622727009306670204996071028061336690366291718751463n,
  5172504399789702452458550583224415301790558941194337190035441508103183388987n,
  6686473297578275808822003704722284278892335730899287687997898239052863590235n,
  19426913098142877404613120616123695099909113097119499573837343516470853338513n,
  5120337081764243150760446206763109494847464512045895114970710519826059751800n,
  5055737465570446530938379301905385631528718027725177854815404507095601126720n,
  14235578612970484492268974539959119923625505766550088220840324058885914976980n,
  653592517890187950103239281291172267359747551606210609563961204572842639923n,
  5507360526092411682502736946959369987101940689834541471605074817375175870579n,
  7864202866011437199771472205361912625244234597659755013419363091895334445453n,
  21294659996736305811805196472076519801392453844037698272479731199885739891648n,
  13767183507040326119772335839274719411331242166231012705169069242737428254651n,
  810181532076738148308457416289197585577119693706380535394811298325092337781n,
  14232321930654703053193240133923161848171310212544136614525040874814292190478n,
  16796904728299128263054838299534612533844352058851230375569421467352578781209n,
  16256310366973209550759123431979563367001604350120872788217761535379268327259n,
  19791658638819031543640174069980007021961272701723090073894685478509001321817n,
  7046232469803978873754056165670086532908888046886780200907660308846356865119n,
  16001732848952745747636754668380555263330934909183814105655567108556497219752n,
  9737276123084413897604802930591512772593843242069849260396983774140735981896n,
  11410895086919039954381533622971292904413121053792570364694836768885182251535n,
  19098362474249267294548762387533474746422711206129028436248281690105483603471n,
  11013788190750472643548844759298623898218957233582881400726340624764440203586n,
  2206958256327295151076063922661677909471794458896944583339625762978736821035n,
  7171889270225471948987523104033632910444398328090760036609063776968837717795n,
  2510237900514902891152324520472140114359583819338640775472608119384714834368n,
  8825275525296082671615660088137472022727508654813239986303576303490504107418n,
  1481125575303576470988538039195271612778457110700618040436600537924912146613n,
  16268684562967416784133317570130804847322980788316762518215429249893668424280n,
  4681491452239189664806745521067158092729838954919425311759965958272644506354n,
  3131438137839074317765338377823608627360421824842227925080193892542578675835n,
  7930402370812046914611776451748034256998580373012248216998696754202474945793n,
  8973151117361309058790078507956716669068786070949641445408234962176963060145n,
  10223139291409280771165469989652431067575076252562753663259473331031932716923n,
  2232089286698717316374057160056566551249777684520809735680538268209217819725n,
  16930089744400890347392540468934821520000065594669279286854302439710657571308n,
  21739597952486540111798430281275997558482064077591840966152905690279247146674n,
  7508315029150148468008716674010060103310093296969466203204862163743615534994n,
  11418894863682894988747041469969889669847284797234703818032750410328384432224n,
  10895338268862022698088163806301557188640023613155321294365781481663489837917n,
  18644184384117747990653304688839904082421784959872380449968500304556054962449n,
  7414443845282852488299349772251184564170443662081877445177167932875038836497n,
  5391299369598751507276083947272874512197023231529277107201098701900193273851n,
  10329906873896253554985208009869159014028187242848161393978194008068001342262n,
  4711719500416619550464783480084256452493890461073147512131129596065578741786n,
  11943219201565014805519989716407790139241726526989183705078747065985453201504n,
  4298705349772984837150885571712355513879480272326239023123910904259614053334n,
  9999044003322463509208400801275356671266978396985433172455084837770460579627n,
  4908416131442887573991189028182614782884545304889259793974797565686968097291n,
  11963412684806827200577486696316210731159599844307091475104710684559519773777n,
  20129916000261129180023520480843084814481184380399868943565043864970719708502n,
  12884788430473747619080473633364244616344003003135883061507342348586143092592n,
  20286808211545908191036106582330883564479538831989852602050135926112143921015n,
  16282045180030846845043407450751207026423331632332114205316676731302016331498n,
  4332932669439410887701725251009073017227450696965904037736403407953448682093n,
  11105712698773407689561953778861118250080830258196150686012791790342360778288n,
  21853934471586954540926699232107176721894655187276984175226220218852955976831n,
  9807888223112768841912392164376763820266226276821186661925633831143729724792n,
  13411808896854134882869416756427789378942943805153730705795307450368858622668n,
  17906847067500673080192335286161014930416613104209700445088168479205894040011n,
  14554387648466176616800733804942239711702169161888492380425023505790070369632n,
  4264116751358967409634966292436919795665643055548061693088119780787376143967n,
  2401104597023440271473786738539405349187326308074330930748109868990675625380n,
  12251645483867233248963286274239998200789646392205783056343767189806123148785n,
  15331181254680049984374210433775713530849624954688899814297733641575188164316n,
  13108834590369183125338853868477110922788848506677889928217413952560148766472n,
  6843160824078397950058285123048455551935389277899379615286104657075620692224n,
  10151103286206275742153883485231683504642432930275602063393479013696349676320n,
  7074320081443088514060123546121507442501369977071685257650287261047855962224n,
  11413928794424774638606755585641504971720734248726394295158115188173278890938n,
  7312756097842145322667451519888915975561412209738441762091369106604423801080n,
  7181677521425162567568557182629489303281861794357882492140051324529826589361n,
  15123155547166304758320442783720138372005699143801247333941013553002921430306n,
  13409242754315411433193860530743374419854094495153957441316635981078068351329n
];
var POSEIDON_MDS = [
  7511745149465107256748700652201246547602992235352608707588321460060273774987n,
  10370080108974718697676803824769673834027675643658433702224577712625900127200n,
  19705173408229649878903981084052839426532978878058043055305024233888854471533n,
  18732019378264290557468133440468564866454307626475683536618613112504878618481n,
  20870176810702568768751421378473869562658540583882454726129544628203806653987n,
  7266061498423634438633389053804536045105766754026813321943009179476902321146n,
  9131299761947733513298312097611845208338517739621853568979632113419485819303n,
  10595341252162738537912664445405114076324478519622938027420701542910180337937n,
  11597556804922396090267472882856054602429588299176362916247939723151043581408n
];

// src/poseidon.js
var BN254_SCALAR_FIELD = 21888242871839275222246405745257275088548364400416034343698204186575808495617n;
function canonical(value) {
  if (typeof value !== "bigint" || value < 0n || value >= BN254_SCALAR_FIELD) {
    throw new RangeError("noncanonical BN254 scalar field element");
  }
  return value;
}
function encodeField(value) {
  let remaining = canonical(value);
  const bytes6 = new Uint8Array(32);
  for (let index = 31; index >= 0; index--) {
    bytes6[index] = Number(remaining & 255n);
    remaining >>= 8n;
  }
  return bytes6;
}
function decodeField(bytes6) {
  if (!(bytes6 instanceof Uint8Array) || bytes6.length !== 32) {
    throw new TypeError("field element must contain 32 bytes");
  }
  let value = 0n;
  for (const byte of bytes6) value = value * 256n + BigInt(byte);
  return canonical(value);
}
function poseidonPermutation(input) {
  if (!Array.isArray(input) || input.length !== 3) {
    throw new TypeError("Poseidon state must have three elements");
  }
  let state = input.map(canonical);
  const field2 = BN254_SCALAR_FIELD;
  for (let round = 0; round < 65; round++) {
    const nonlinearity = state.map((value, index) => {
      const shifted = (value + POSEIDON_RC[round * 3 + index]) % field2;
      if (index !== 0 && round >= 4 && round < 61) return shifted;
      const squared = shifted * shifted % field2;
      return squared * squared % field2 * shifted % field2;
    });
    state = [0, 1, 2].map((row) => (POSEIDON_MDS[row * 3] * nonlinearity[0] + POSEIDON_MDS[row * 3 + 1] * nonlinearity[1] + POSEIDON_MDS[row * 3 + 2] * nonlinearity[2]) % field2);
  }
  return state;
}
function poseidonBytes(input) {
  if (!(input instanceof Uint8Array)) {
    throw new TypeError("Poseidon input must be bytes");
  }
  const size = Math.ceil((input.length + 1) / 31) * 31;
  const padded = new Uint8Array(size);
  padded.set(input);
  padded[input.length] = 1;
  let state = [0n, 0n, 0n];
  for (let offset = 0; offset < size; offset += 62) {
    for (let index = 0; index < 2; index++) {
      const start = offset + index * 31;
      if (start >= size) break;
      let element = 0n;
      for (let pos = start; pos < start + 31; pos++) {
        element = element * 256n + BigInt(padded[pos]);
      }
      state[index] = (state[index] + element) % BN254_SCALAR_FIELD;
    }
    state = poseidonPermutation(state);
  }
  return encodeField(state[0]);
}

// src/notes.js
var text = new TextEncoder();
var MAX_MONEY_SATS = 2100000000000000000n;
var X25519_FIELD = (1n << 255n) - 19n;
var OWNER_TAG = text.encode("NIP043/owner/CP1");
var NK_TAG = text.encode("NIP043/nk/CP1");
var CM_TAG = text.encode("NIP043/cm/CP1");
var NF_TAG = text.encode("NIP043/nf/CP1");
function bytes32(value, name) {
  if (!(value instanceof Uint8Array) || value.length !== 32) {
    throw new TypeError(`${name} must contain 32 bytes`);
  }
  return value;
}
function join(...parts) {
  const result = new Uint8Array(parts.reduce((size, part) => size + part.length, 0));
  let offset = 0;
  for (const part of parts) {
    result.set(part, offset);
    offset += part.length;
  }
  return result;
}
function validViewPublic(value) {
  bytes32(value, "viewPub");
  let element = 0n;
  for (let i = 31; i >= 0; i--) element = element * 256n + BigInt(value[i]);
  if (element === 0n || element >= X25519_FIELD) {
    throw new RangeError("noncanonical X25519 view public key");
  }
  return value;
}
function amountValue(amount) {
  if (typeof amount !== "bigint" && !(typeof amount === "string" && /^[1-9][0-9]*$/.test(amount))) {
    throw new TypeError("amount must be an exact positive bigint or decimal string");
  }
  const value = BigInt(amount);
  if (value < 1n || value > MAX_MONEY_SATS) {
    throw new RangeError("amount exceeds allowed atomic value");
  }
  return value;
}
function encodeNote({ domain, assetId, owner, viewPub, amountAtomic, rho }) {
  bytes32(domain, "domain");
  bytes32(assetId, "assetId");
  bytes32(owner, "owner");
  validViewPublic(viewPub);
  bytes32(rho, "rho");
  if (decodeField(owner) === 0n) throw new RangeError("owner must be nonzero");
  const amount = amountValue(amountAtomic);
  const littleEndian = new Uint8Array(8);
  let remaining = amount;
  for (let i = 0; i < 8; i++) {
    littleEndian[i] = Number(remaining & 255n);
    remaining >>= 8n;
  }
  return join(Uint8Array.of(1), domain, assetId, owner, viewPub, littleEndian, rho);
}
function decodeNote(note) {
  if (!(note instanceof Uint8Array) || note.length !== 169 || note[0] !== 1) {
    throw new TypeError("invalid CP1 note encoding");
  }
  const domain = note.slice(1, 33);
  const assetId = note.slice(33, 65);
  const owner = note.slice(65, 97);
  const viewPub = validViewPublic(note.slice(97, 129));
  const rho = note.slice(137, 169);
  if (decodeField(owner) === 0n) throw new RangeError("owner must be nonzero");
  let amountAtomic = 0n;
  for (let i = 7; i >= 0; i--) amountAtomic = amountAtomic * 256n + BigInt(note[129 + i]);
  amountValue(amountAtomic);
  return { domain, assetId, owner, viewPub, amountAtomic, rho };
}
function deriveOwner(domain, spendSecret) {
  return poseidonBytes(join(OWNER_TAG, bytes32(domain, "domain"), bytes32(spendSecret, "spendSecret")));
}
function deriveNullifierKey(domain, spendSecret) {
  return poseidonBytes(join(NK_TAG, bytes32(domain, "domain"), bytes32(spendSecret, "spendSecret")));
}
function noteCommitment(note) {
  decodeNote(note);
  const cm = poseidonBytes(join(CM_TAG, note));
  if (decodeField(cm) === 0n) throw new RangeError("note commitment must be nonzero");
  return cm;
}
function noteNullifier(note, spendSecret) {
  const { domain, owner, rho } = decodeNote(note);
  const derivedOwner = deriveOwner(domain, spendSecret);
  let different = 0;
  for (let i = 0; i < 32; i++) different |= owner[i] ^ derivedOwner[i];
  if (different !== 0) {
    throw new Error("spend secret does not own this note");
  }
  return poseidonBytes(join(
    NF_TAG,
    domain,
    deriveNullifierKey(domain, spendSecret),
    rho,
    noteCommitment(note)
  ));
}

// node_modules/@noble/hashes/_u64.js
var U32_MASK64 = /* @__PURE__ */ BigInt(2 ** 32 - 1);
var _32n = /* @__PURE__ */ BigInt(32);
function fromBig(n, le2 = false) {
  if (le2)
    return { h: Number(n & U32_MASK64), l: Number(n >> _32n & U32_MASK64) };
  return { h: Number(n >> _32n & U32_MASK64) | 0, l: Number(n & U32_MASK64) | 0 };
}
function split(lst, le2 = false) {
  const len = lst.length;
  let Ah = new Uint32Array(len);
  let Al = new Uint32Array(len);
  for (let i = 0; i < len; i++) {
    const { h, l } = fromBig(lst[i], le2);
    [Ah[i], Al[i]] = [h, l];
  }
  return [Ah, Al];
}
var shrSH = (h, _l, s) => h >>> s;
var shrSL = (h, l, s) => h << 32 - s | l >>> s;
var rotrSH = (h, l, s) => h >>> s | l << 32 - s;
var rotrSL = (h, l, s) => h << 32 - s | l >>> s;
var rotrBH = (h, l, s) => h << 64 - s | l >>> s - 32;
var rotrBL = (h, l, s) => h >>> s - 32 | l << 64 - s;
var rotr32H = (_h, l) => l;
var rotr32L = (h, _l) => h;
function add(Ah, Al, Bh, Bl) {
  const l = (Al >>> 0) + (Bl >>> 0);
  return { h: Ah + Bh + (l / 2 ** 32 | 0) | 0, l: l | 0 };
}
var add3L = (Al, Bl, Cl) => (Al >>> 0) + (Bl >>> 0) + (Cl >>> 0);
var add3H = (low, Ah, Bh, Ch) => Ah + Bh + Ch + (low / 2 ** 32 | 0) | 0;
var add4L = (Al, Bl, Cl, Dl) => (Al >>> 0) + (Bl >>> 0) + (Cl >>> 0) + (Dl >>> 0);
var add4H = (low, Ah, Bh, Ch, Dh) => Ah + Bh + Ch + Dh + (low / 2 ** 32 | 0) | 0;
var add5L = (Al, Bl, Cl, Dl, El) => (Al >>> 0) + (Bl >>> 0) + (Cl >>> 0) + (Dl >>> 0) + (El >>> 0);
var add5H = (low, Ah, Bh, Ch, Dh, Eh) => Ah + Bh + Ch + Dh + Eh + (low / 2 ** 32 | 0) | 0;

// node_modules/@noble/hashes/utils.js
function isBytes(a) {
  return a instanceof Uint8Array || ArrayBuffer.isView(a) && a.constructor.name === "Uint8Array" && "BYTES_PER_ELEMENT" in a && a.BYTES_PER_ELEMENT === 1;
}
function anumber(n, title = "") {
  if (typeof n !== "number") {
    const prefix3 = title && `"${title}" `;
    throw new TypeError(`${prefix3}expected number, got ${typeof n}`);
  }
  if (!Number.isSafeInteger(n) || n < 0) {
    const prefix3 = title && `"${title}" `;
    throw new RangeError(`${prefix3}expected integer >= 0, got ${n}`);
  }
}
function abytes(value, length, title = "") {
  const bytes6 = isBytes(value);
  const len = value?.length;
  const needsLen = length !== void 0;
  if (!bytes6 || needsLen && len !== length) {
    const prefix3 = title && `"${title}" `;
    const ofLen = needsLen ? ` of length ${length}` : "";
    const got = bytes6 ? `length=${len}` : `type=${typeof value}`;
    const message2 = prefix3 + "expected Uint8Array" + ofLen + ", got " + got;
    if (!bytes6)
      throw new TypeError(message2);
    throw new RangeError(message2);
  }
  return value;
}
function ahash(h) {
  if (typeof h !== "function" || typeof h.create !== "function")
    throw new TypeError("Hash must wrapped by utils.createHasher");
  anumber(h.outputLen);
  anumber(h.blockLen);
  if (h.outputLen < 1)
    throw new Error('"outputLen" must be >= 1');
  if (h.blockLen < 1)
    throw new Error('"blockLen" must be >= 1');
}
function aexists(instance, checkFinished = true) {
  if (instance.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (checkFinished && instance.finished)
    throw new Error("Hash#digest() has already been called");
}
function aoutput(out, instance) {
  abytes(out, void 0, "digestInto() output");
  const min = instance.outputLen;
  if (out.length < min) {
    throw new RangeError('"digestInto() output" expected to be of length >=' + min);
  }
}
function u8(arr) {
  return new Uint8Array(arr.buffer, arr.byteOffset, arr.byteLength);
}
function u32(arr) {
  return new Uint32Array(arr.buffer, arr.byteOffset, Math.floor(arr.byteLength / 4));
}
function clean(...arrays) {
  for (let i = 0; i < arrays.length; i++) {
    arrays[i].fill(0);
  }
}
function createView(arr) {
  return new DataView(arr.buffer, arr.byteOffset, arr.byteLength);
}
function rotr(word, shift) {
  return word << 32 - shift | word >>> shift;
}
var isLE = /* @__PURE__ */ (() => new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68)();
function byteSwap(word) {
  return word << 24 & 4278190080 | word << 8 & 16711680 | word >>> 8 & 65280 | word >>> 24 & 255;
}
var swap8IfBE = isLE ? (n) => n : (n) => byteSwap(n) >>> 0;
function byteSwap32(arr) {
  for (let i = 0; i < arr.length; i++) {
    arr[i] = byteSwap(arr[i]);
  }
  return arr;
}
var swap32IfBE = isLE ? (u) => u : byteSwap32;
var hasHexBuiltin = /* @__PURE__ */ (() => (
  // @ts-ignore
  typeof Uint8Array.from([]).toHex === "function" && typeof Uint8Array.fromHex === "function"
))();
var hexes = /* @__PURE__ */ Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, "0"));
function bytesToHex(bytes6) {
  abytes(bytes6);
  if (hasHexBuiltin)
    return bytes6.toHex();
  let hex11 = "";
  for (let i = 0; i < bytes6.length; i++) {
    hex11 += hexes[bytes6[i]];
  }
  return hex11;
}
var asciis = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function asciiToBase16(ch) {
  if (ch >= asciis._0 && ch <= asciis._9)
    return ch - asciis._0;
  if (ch >= asciis.A && ch <= asciis.F)
    return ch - (asciis.A - 10);
  if (ch >= asciis.a && ch <= asciis.f)
    return ch - (asciis.a - 10);
  return;
}
function hexToBytes(hex11) {
  if (typeof hex11 !== "string")
    throw new TypeError("hex string expected, got " + typeof hex11);
  if (hasHexBuiltin) {
    try {
      return Uint8Array.fromHex(hex11);
    } catch (error) {
      if (error instanceof SyntaxError)
        throw new RangeError(error.message);
      throw error;
    }
  }
  const hl = hex11.length;
  const al = hl / 2;
  if (hl % 2)
    throw new RangeError("hex string expected, got unpadded hex of length " + hl);
  const array = new Uint8Array(al);
  for (let ai = 0, hi = 0; ai < al; ai++, hi += 2) {
    const n1 = asciiToBase16(hex11.charCodeAt(hi));
    const n2 = asciiToBase16(hex11.charCodeAt(hi + 1));
    if (n1 === void 0 || n2 === void 0) {
      const char = hex11[hi] + hex11[hi + 1];
      throw new RangeError('hex string expected, got non-hex character "' + char + '" at index ' + hi);
    }
    array[ai] = n1 * 16 + n2;
  }
  return array;
}
var nextTick = async () => {
};
async function asyncLoop(iters, tick, cb) {
  let ts = Date.now();
  for (let i = 0; i < iters; i++) {
    cb(i);
    const diff = Date.now() - ts;
    if (diff >= 0 && diff < tick)
      continue;
    await nextTick();
    ts += diff;
  }
}
function utf8ToBytes(str) {
  if (typeof str !== "string")
    throw new TypeError("string expected");
  return new Uint8Array(new TextEncoder().encode(str));
}
function kdfInputToBytes(data, errorTitle = "") {
  if (typeof data === "string")
    return utf8ToBytes(data);
  return abytes(data, void 0, errorTitle);
}
function concatBytes(...arrays) {
  let sum = 0;
  for (let i = 0; i < arrays.length; i++) {
    const a = arrays[i];
    abytes(a);
    sum += a.length;
  }
  const res = new Uint8Array(sum);
  for (let i = 0, pad = 0; i < arrays.length; i++) {
    const a = arrays[i];
    res.set(a, pad);
    pad += a.length;
  }
  return res;
}
function checkOpts(defaults, opts) {
  if (opts !== void 0 && {}.toString.call(opts) !== "[object Object]")
    throw new TypeError("options must be object or undefined");
  const merged = Object.assign(defaults, opts);
  return merged;
}
function createHasher(hashCons, info = {}) {
  const hashC = (msg, opts) => hashCons(opts).update(msg).digest();
  const tmp = hashCons(void 0);
  hashC.outputLen = tmp.outputLen;
  hashC.blockLen = tmp.blockLen;
  hashC.canXOF = tmp.canXOF;
  hashC.create = (opts) => hashCons(opts);
  Object.assign(hashC, info);
  return Object.freeze(hashC);
}
var oidNist = (suffix) => ({
  // Current NIST hashAlgs suffixes used here fit in one DER subidentifier octet.
  // Larger suffix values would need base-128 OID encoding and a different length byte.
  oid: Uint8Array.from([6, 9, 96, 134, 72, 1, 101, 3, 4, 2, suffix])
});

// node_modules/@noble/hashes/_blake.js
var BSIGMA = /* @__PURE__ */ Uint8Array.from([
  0,
  1,
  2,
  3,
  4,
  5,
  6,
  7,
  8,
  9,
  10,
  11,
  12,
  13,
  14,
  15,
  14,
  10,
  4,
  8,
  9,
  15,
  13,
  6,
  1,
  12,
  0,
  2,
  11,
  7,
  5,
  3,
  11,
  8,
  12,
  0,
  5,
  2,
  15,
  13,
  10,
  14,
  3,
  6,
  7,
  1,
  9,
  4,
  7,
  9,
  3,
  1,
  13,
  12,
  11,
  14,
  2,
  6,
  5,
  10,
  4,
  0,
  15,
  8,
  9,
  0,
  5,
  7,
  2,
  4,
  10,
  15,
  14,
  1,
  11,
  12,
  6,
  8,
  3,
  13,
  2,
  12,
  6,
  10,
  0,
  11,
  8,
  3,
  4,
  13,
  7,
  5,
  15,
  14,
  1,
  9,
  12,
  5,
  1,
  15,
  14,
  13,
  4,
  10,
  0,
  7,
  6,
  3,
  9,
  2,
  8,
  11,
  13,
  11,
  7,
  14,
  12,
  1,
  3,
  9,
  5,
  0,
  15,
  4,
  8,
  6,
  2,
  10,
  6,
  15,
  14,
  9,
  11,
  3,
  0,
  8,
  12,
  2,
  13,
  7,
  1,
  4,
  10,
  5,
  10,
  2,
  8,
  4,
  7,
  6,
  1,
  5,
  15,
  11,
  9,
  14,
  3,
  12,
  13,
  0,
  0,
  1,
  2,
  3,
  4,
  5,
  6,
  7,
  8,
  9,
  10,
  11,
  12,
  13,
  14,
  15,
  14,
  10,
  4,
  8,
  9,
  15,
  13,
  6,
  1,
  12,
  0,
  2,
  11,
  7,
  5,
  3,
  // Blake1, unused in others
  11,
  8,
  12,
  0,
  5,
  2,
  15,
  13,
  10,
  14,
  3,
  6,
  7,
  1,
  9,
  4,
  7,
  9,
  3,
  1,
  13,
  12,
  11,
  14,
  2,
  6,
  5,
  10,
  4,
  0,
  15,
  8,
  9,
  0,
  5,
  7,
  2,
  4,
  10,
  15,
  14,
  1,
  11,
  12,
  6,
  8,
  3,
  13,
  2,
  12,
  6,
  10,
  0,
  11,
  8,
  3,
  4,
  13,
  7,
  5,
  15,
  14,
  1,
  9
]);

// node_modules/@noble/hashes/_md.js
function Chi(a, b, c) {
  return a & b ^ ~a & c;
}
function Maj(a, b, c) {
  return a & b ^ a & c ^ b & c;
}
var HashMD = class {
  blockLen;
  outputLen;
  canXOF = false;
  padOffset;
  isLE;
  // For partial updates less than block size
  buffer;
  view;
  finished = false;
  length = 0;
  pos = 0;
  destroyed = false;
  constructor(blockLen, outputLen, padOffset, isLE3) {
    this.blockLen = blockLen;
    this.outputLen = outputLen;
    this.padOffset = padOffset;
    this.isLE = isLE3;
    this.buffer = new Uint8Array(blockLen);
    this.view = createView(this.buffer);
  }
  update(data) {
    aexists(this);
    abytes(data);
    const { view, buffer, blockLen } = this;
    const len = data.length;
    for (let pos = 0; pos < len; ) {
      const take = Math.min(blockLen - this.pos, len - pos);
      if (take === blockLen) {
        const dataView = createView(data);
        for (; blockLen <= len - pos; pos += blockLen)
          this.process(dataView, pos);
        continue;
      }
      buffer.set(data.subarray(pos, pos + take), this.pos);
      this.pos += take;
      pos += take;
      if (this.pos === blockLen) {
        this.process(view, 0);
        this.pos = 0;
      }
    }
    this.length += data.length;
    this.roundClean();
    return this;
  }
  digestInto(out) {
    aexists(this);
    aoutput(out, this);
    this.finished = true;
    const { buffer, view, blockLen, isLE: isLE3 } = this;
    let { pos } = this;
    buffer[pos++] = 128;
    clean(this.buffer.subarray(pos));
    if (this.padOffset > blockLen - pos) {
      this.process(view, 0);
      pos = 0;
    }
    for (let i = pos; i < blockLen; i++)
      buffer[i] = 0;
    view.setBigUint64(blockLen - 8, BigInt(this.length * 8), isLE3);
    this.process(view, 0);
    const oview = createView(out);
    const len = this.outputLen;
    if (len % 4)
      throw new Error("_sha2: outputLen must be aligned to 32bit");
    const outLen = len / 4;
    const state = this.get();
    if (outLen > state.length)
      throw new Error("_sha2: outputLen bigger than state");
    for (let i = 0; i < outLen; i++)
      oview.setUint32(4 * i, state[i], isLE3);
  }
  digest() {
    const { buffer, outputLen } = this;
    this.digestInto(buffer);
    const res = buffer.slice(0, outputLen);
    this.destroy();
    return res;
  }
  _cloneInto(to) {
    to ||= new this.constructor();
    to.set(...this.get());
    const { blockLen, buffer, length, finished, destroyed, pos } = this;
    to.destroyed = destroyed;
    to.finished = finished;
    to.length = length;
    to.pos = pos;
    if (length % blockLen)
      to.buffer.set(buffer);
    return to;
  }
  clone() {
    return this._cloneInto();
  }
};
var SHA256_IV = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]);
var SHA512_IV = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  4089235720,
  3144134277,
  2227873595,
  1013904242,
  4271175723,
  2773480762,
  1595750129,
  1359893119,
  2917565137,
  2600822924,
  725511199,
  528734635,
  4215389547,
  1541459225,
  327033209
]);

// node_modules/@noble/hashes/blake2.js
var B2B_IV = /* @__PURE__ */ Uint32Array.from([
  4089235720,
  1779033703,
  2227873595,
  3144134277,
  4271175723,
  1013904242,
  1595750129,
  2773480762,
  2917565137,
  1359893119,
  725511199,
  2600822924,
  4215389547,
  528734635,
  327033209,
  1541459225
]);
var BBUF = /* @__PURE__ */ new Uint32Array(32);
function G1b(a, b, c, d, msg, x) {
  const Xl = msg[x], Xh = msg[x + 1];
  let Al = BBUF[2 * a], Ah = BBUF[2 * a + 1];
  let Bl = BBUF[2 * b], Bh = BBUF[2 * b + 1];
  let Cl = BBUF[2 * c], Ch = BBUF[2 * c + 1];
  let Dl = BBUF[2 * d], Dh = BBUF[2 * d + 1];
  let ll = add3L(Al, Bl, Xl);
  Ah = add3H(ll, Ah, Bh, Xh);
  Al = ll | 0;
  ({ Dh, Dl } = { Dh: Dh ^ Ah, Dl: Dl ^ Al });
  ({ Dh, Dl } = { Dh: rotr32H(Dh, Dl), Dl: rotr32L(Dh, Dl) });
  ({ h: Ch, l: Cl } = add(Ch, Cl, Dh, Dl));
  ({ Bh, Bl } = { Bh: Bh ^ Ch, Bl: Bl ^ Cl });
  ({ Bh, Bl } = { Bh: rotrSH(Bh, Bl, 24), Bl: rotrSL(Bh, Bl, 24) });
  BBUF[2 * a] = Al, BBUF[2 * a + 1] = Ah;
  BBUF[2 * b] = Bl, BBUF[2 * b + 1] = Bh;
  BBUF[2 * c] = Cl, BBUF[2 * c + 1] = Ch;
  BBUF[2 * d] = Dl, BBUF[2 * d + 1] = Dh;
}
function G2b(a, b, c, d, msg, x) {
  const Xl = msg[x], Xh = msg[x + 1];
  let Al = BBUF[2 * a], Ah = BBUF[2 * a + 1];
  let Bl = BBUF[2 * b], Bh = BBUF[2 * b + 1];
  let Cl = BBUF[2 * c], Ch = BBUF[2 * c + 1];
  let Dl = BBUF[2 * d], Dh = BBUF[2 * d + 1];
  let ll = add3L(Al, Bl, Xl);
  Ah = add3H(ll, Ah, Bh, Xh);
  Al = ll | 0;
  ({ Dh, Dl } = { Dh: Dh ^ Ah, Dl: Dl ^ Al });
  ({ Dh, Dl } = { Dh: rotrSH(Dh, Dl, 16), Dl: rotrSL(Dh, Dl, 16) });
  ({ h: Ch, l: Cl } = add(Ch, Cl, Dh, Dl));
  ({ Bh, Bl } = { Bh: Bh ^ Ch, Bl: Bl ^ Cl });
  ({ Bh, Bl } = { Bh: rotrBH(Bh, Bl, 63), Bl: rotrBL(Bh, Bl, 63) });
  BBUF[2 * a] = Al, BBUF[2 * a + 1] = Ah;
  BBUF[2 * b] = Bl, BBUF[2 * b + 1] = Bh;
  BBUF[2 * c] = Cl, BBUF[2 * c + 1] = Ch;
  BBUF[2 * d] = Dl, BBUF[2 * d + 1] = Dh;
}
function checkBlake2Opts(outputLen, opts = {}, keyLen, saltLen, persLen) {
  anumber(keyLen);
  if (outputLen <= 0 || outputLen > keyLen)
    throw new Error("outputLen bigger than keyLen");
  const { key, salt, personalization } = opts;
  if (key !== void 0 && (key.length < 1 || key.length > keyLen))
    throw new Error('"key" expected to be undefined or of length=1..' + keyLen);
  if (salt !== void 0)
    abytes(salt, saltLen, "salt");
  if (personalization !== void 0)
    abytes(personalization, persLen, "personalization");
}
var _BLAKE2 = class {
  buffer;
  buffer32;
  finished = false;
  destroyed = false;
  length = 0;
  pos = 0;
  blockLen;
  outputLen;
  canXOF = false;
  constructor(blockLen, outputLen) {
    anumber(blockLen);
    anumber(outputLen);
    this.blockLen = blockLen;
    this.outputLen = outputLen;
    this.buffer = new Uint8Array(blockLen);
    this.buffer32 = u32(this.buffer);
  }
  update(data) {
    aexists(this);
    abytes(data);
    const { blockLen, buffer, buffer32 } = this;
    const len = data.length;
    const offset = data.byteOffset;
    const buf = data.buffer;
    for (let pos = 0; pos < len; ) {
      if (this.pos === blockLen) {
        swap32IfBE(buffer32);
        this.compress(buffer32, 0, false);
        swap32IfBE(buffer32);
        this.pos = 0;
      }
      const take = Math.min(blockLen - this.pos, len - pos);
      const dataOffset = offset + pos;
      if (take === blockLen && !(dataOffset % 4) && pos + take < len) {
        const data32 = new Uint32Array(buf, dataOffset, Math.floor((len - pos) / 4));
        swap32IfBE(data32);
        for (let pos32 = 0; pos + blockLen < len; pos32 += buffer32.length, pos += blockLen) {
          this.length += blockLen;
          this.compress(data32, pos32, false);
        }
        swap32IfBE(data32);
        continue;
      }
      buffer.set(data.subarray(pos, pos + take), this.pos);
      this.pos += take;
      this.length += take;
      pos += take;
    }
    return this;
  }
  digestInto(out) {
    aexists(this);
    aoutput(out, this);
    const { pos, buffer32 } = this;
    this.finished = true;
    clean(this.buffer.subarray(pos));
    swap32IfBE(buffer32);
    this.compress(buffer32, 0, true);
    swap32IfBE(buffer32);
    if (out.byteOffset & 3)
      throw new RangeError('"digestInto() output" expected 4-byte aligned byteOffset, got ' + out.byteOffset);
    const state = this.get();
    const out32 = u32(out);
    const full = Math.floor(this.outputLen / 4);
    for (let i = 0; i < full; i++)
      out32[i] = swap8IfBE(state[i]);
    const tail = this.outputLen % 4;
    if (!tail)
      return;
    const off = full * 4;
    const word = state[full];
    for (let i = 0; i < tail; i++)
      out[off + i] = word >>> 8 * i;
  }
  digest() {
    const { buffer, outputLen } = this;
    this.digestInto(buffer);
    const res = buffer.slice(0, outputLen);
    this.destroy();
    return res;
  }
  _cloneInto(to) {
    const { buffer, length, finished, destroyed, outputLen, pos } = this;
    to ||= new this.constructor({ dkLen: outputLen });
    to.set(...this.get());
    to.buffer.set(buffer);
    to.destroyed = destroyed;
    to.finished = finished;
    to.length = length;
    to.pos = pos;
    to.outputLen = outputLen;
    return to;
  }
  clone() {
    return this._cloneInto();
  }
};
var _BLAKE2b = class extends _BLAKE2 {
  // Same IV words as SHA-512 / BLAKE2b, encoded as LE u32 low/high halves.
  v0l = B2B_IV[0] | 0;
  v0h = B2B_IV[1] | 0;
  v1l = B2B_IV[2] | 0;
  v1h = B2B_IV[3] | 0;
  v2l = B2B_IV[4] | 0;
  v2h = B2B_IV[5] | 0;
  v3l = B2B_IV[6] | 0;
  v3h = B2B_IV[7] | 0;
  v4l = B2B_IV[8] | 0;
  v4h = B2B_IV[9] | 0;
  v5l = B2B_IV[10] | 0;
  v5h = B2B_IV[11] | 0;
  v6l = B2B_IV[12] | 0;
  v6h = B2B_IV[13] | 0;
  v7l = B2B_IV[14] | 0;
  v7h = B2B_IV[15] | 0;
  constructor(opts = {}) {
    const olen = opts.dkLen === void 0 ? 64 : opts.dkLen;
    super(128, olen);
    checkBlake2Opts(olen, opts, 64, 16, 16);
    let { key, personalization, salt } = opts;
    let keyLength = 0;
    if (key !== void 0) {
      abytes(key, void 0, "key");
      keyLength = key.length;
    }
    this.v0l ^= this.outputLen | keyLength << 8 | 1 << 16 | 1 << 24;
    if (salt !== void 0) {
      abytes(salt, void 0, "salt");
      const slt = u32(salt);
      this.v4l ^= swap8IfBE(slt[0]);
      this.v4h ^= swap8IfBE(slt[1]);
      this.v5l ^= swap8IfBE(slt[2]);
      this.v5h ^= swap8IfBE(slt[3]);
    }
    if (personalization !== void 0) {
      abytes(personalization, void 0, "personalization");
      const pers = u32(personalization);
      this.v6l ^= swap8IfBE(pers[0]);
      this.v6h ^= swap8IfBE(pers[1]);
      this.v7l ^= swap8IfBE(pers[2]);
      this.v7h ^= swap8IfBE(pers[3]);
    }
    if (key !== void 0) {
      const tmp = new Uint8Array(this.blockLen);
      tmp.set(key);
      this.update(tmp);
    }
  }
  // prettier-ignore
  get() {
    let { v0l, v0h, v1l, v1h, v2l, v2h, v3l, v3h, v4l, v4h, v5l, v5h, v6l, v6h, v7l, v7h } = this;
    return [v0l, v0h, v1l, v1h, v2l, v2h, v3l, v3h, v4l, v4h, v5l, v5h, v6l, v6h, v7l, v7h];
  }
  // prettier-ignore
  set(v0l, v0h, v1l, v1h, v2l, v2h, v3l, v3h, v4l, v4h, v5l, v5h, v6l, v6h, v7l, v7h) {
    this.v0l = v0l | 0;
    this.v0h = v0h | 0;
    this.v1l = v1l | 0;
    this.v1h = v1h | 0;
    this.v2l = v2l | 0;
    this.v2h = v2h | 0;
    this.v3l = v3l | 0;
    this.v3h = v3h | 0;
    this.v4l = v4l | 0;
    this.v4h = v4h | 0;
    this.v5l = v5l | 0;
    this.v5h = v5h | 0;
    this.v6l = v6l | 0;
    this.v6h = v6h | 0;
    this.v7l = v7l | 0;
    this.v7h = v7h | 0;
  }
  compress(msg, offset, isLast) {
    this.get().forEach((v, i) => BBUF[i] = v);
    BBUF.set(B2B_IV, 16);
    let { h, l } = fromBig(BigInt(this.length));
    BBUF[24] = B2B_IV[8] ^ l;
    BBUF[25] = B2B_IV[9] ^ h;
    if (isLast) {
      BBUF[28] = ~BBUF[28];
      BBUF[29] = ~BBUF[29];
    }
    let j = 0;
    const s = BSIGMA;
    for (let i = 0; i < 12; i++) {
      G1b(0, 4, 8, 12, msg, offset + 2 * s[j++]);
      G2b(0, 4, 8, 12, msg, offset + 2 * s[j++]);
      G1b(1, 5, 9, 13, msg, offset + 2 * s[j++]);
      G2b(1, 5, 9, 13, msg, offset + 2 * s[j++]);
      G1b(2, 6, 10, 14, msg, offset + 2 * s[j++]);
      G2b(2, 6, 10, 14, msg, offset + 2 * s[j++]);
      G1b(3, 7, 11, 15, msg, offset + 2 * s[j++]);
      G2b(3, 7, 11, 15, msg, offset + 2 * s[j++]);
      G1b(0, 5, 10, 15, msg, offset + 2 * s[j++]);
      G2b(0, 5, 10, 15, msg, offset + 2 * s[j++]);
      G1b(1, 6, 11, 12, msg, offset + 2 * s[j++]);
      G2b(1, 6, 11, 12, msg, offset + 2 * s[j++]);
      G1b(2, 7, 8, 13, msg, offset + 2 * s[j++]);
      G2b(2, 7, 8, 13, msg, offset + 2 * s[j++]);
      G1b(3, 4, 9, 14, msg, offset + 2 * s[j++]);
      G2b(3, 4, 9, 14, msg, offset + 2 * s[j++]);
    }
    this.v0l ^= BBUF[0] ^ BBUF[16];
    this.v0h ^= BBUF[1] ^ BBUF[17];
    this.v1l ^= BBUF[2] ^ BBUF[18];
    this.v1h ^= BBUF[3] ^ BBUF[19];
    this.v2l ^= BBUF[4] ^ BBUF[20];
    this.v2h ^= BBUF[5] ^ BBUF[21];
    this.v3l ^= BBUF[6] ^ BBUF[22];
    this.v3h ^= BBUF[7] ^ BBUF[23];
    this.v4l ^= BBUF[8] ^ BBUF[24];
    this.v4h ^= BBUF[9] ^ BBUF[25];
    this.v5l ^= BBUF[10] ^ BBUF[26];
    this.v5h ^= BBUF[11] ^ BBUF[27];
    this.v6l ^= BBUF[12] ^ BBUF[28];
    this.v6h ^= BBUF[13] ^ BBUF[29];
    this.v7l ^= BBUF[14] ^ BBUF[30];
    this.v7h ^= BBUF[15] ^ BBUF[31];
    clean(BBUF);
  }
  destroy() {
    this.destroyed = true;
    clean(this.buffer32);
    this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
};
var blake2b = /* @__PURE__ */ createHasher((opts) => new _BLAKE2b(opts));

// node_modules/@noble/hashes/argon2.js
var AT = { Argond2d: 0, Argon2i: 1, Argon2id: 2 };
var ARGON2_SYNC_POINTS = 4;
var abytesOrZero = (buf, errorTitle = "") => {
  if (buf === void 0)
    return Uint8Array.of();
  return kdfInputToBytes(buf, errorTitle);
};
function mul(a, b) {
  const aL = a & 65535;
  const aH = a >>> 16;
  const bL = b & 65535;
  const bH = b >>> 16;
  const ll = Math.imul(aL, bL);
  const hl = Math.imul(aH, bL);
  const lh = Math.imul(aL, bH);
  const hh = Math.imul(aH, bH);
  const carry = (ll >>> 16) + (hl & 65535) + lh;
  const high = hh + (hl >>> 16) + (carry >>> 16) | 0;
  const low = carry << 16 | ll & 65535;
  return { h: high, l: low };
}
function mul2(a, b) {
  const { h, l } = mul(a, b);
  return { h: (h << 1 | l >>> 31) & 4294967295, l: l << 1 & 4294967295 };
}
function blamka(Ah, Al, Bh, Bl) {
  const { h: Ch, l: Cl } = mul2(Al, Bl);
  const Rll = add3L(Al, Bl, Cl);
  return { h: add3H(Rll, Ah, Bh, Ch), l: Rll | 0 };
}
var A2_BUF = new Uint32Array(256);
function G(a, b, c, d) {
  let Al = A2_BUF[2 * a], Ah = A2_BUF[2 * a + 1];
  let Bl = A2_BUF[2 * b], Bh = A2_BUF[2 * b + 1];
  let Cl = A2_BUF[2 * c], Ch = A2_BUF[2 * c + 1];
  let Dl = A2_BUF[2 * d], Dh = A2_BUF[2 * d + 1];
  ({ h: Ah, l: Al } = blamka(Ah, Al, Bh, Bl));
  ({ Dh, Dl } = { Dh: Dh ^ Ah, Dl: Dl ^ Al });
  ({ Dh, Dl } = { Dh: rotr32H(Dh, Dl), Dl: rotr32L(Dh, Dl) });
  ({ h: Ch, l: Cl } = blamka(Ch, Cl, Dh, Dl));
  ({ Bh, Bl } = { Bh: Bh ^ Ch, Bl: Bl ^ Cl });
  ({ Bh, Bl } = { Bh: rotrSH(Bh, Bl, 24), Bl: rotrSL(Bh, Bl, 24) });
  ({ h: Ah, l: Al } = blamka(Ah, Al, Bh, Bl));
  ({ Dh, Dl } = { Dh: Dh ^ Ah, Dl: Dl ^ Al });
  ({ Dh, Dl } = { Dh: rotrSH(Dh, Dl, 16), Dl: rotrSL(Dh, Dl, 16) });
  ({ h: Ch, l: Cl } = blamka(Ch, Cl, Dh, Dl));
  ({ Bh, Bl } = { Bh: Bh ^ Ch, Bl: Bl ^ Cl });
  ({ Bh, Bl } = { Bh: rotrBH(Bh, Bl, 63), Bl: rotrBL(Bh, Bl, 63) });
  A2_BUF[2 * a] = Al, A2_BUF[2 * a + 1] = Ah;
  A2_BUF[2 * b] = Bl, A2_BUF[2 * b + 1] = Bh;
  A2_BUF[2 * c] = Cl, A2_BUF[2 * c + 1] = Ch;
  A2_BUF[2 * d] = Dl, A2_BUF[2 * d + 1] = Dh;
}
function P(v00, v01, v02, v03, v04, v05, v06, v07, v08, v09, v10, v11, v12, v13, v14, v15) {
  G(v00, v04, v08, v12);
  G(v01, v05, v09, v13);
  G(v02, v06, v10, v14);
  G(v03, v07, v11, v15);
  G(v00, v05, v10, v15);
  G(v01, v06, v11, v12);
  G(v02, v07, v08, v13);
  G(v03, v04, v09, v14);
}
function block(x, xPos, yPos, outPos, needXor) {
  for (let i = 0; i < 256; i++)
    A2_BUF[i] = x[xPos + i] ^ x[yPos + i];
  for (let i = 0; i < 128; i += 16) {
    P(i, i + 1, i + 2, i + 3, i + 4, i + 5, i + 6, i + 7, i + 8, i + 9, i + 10, i + 11, i + 12, i + 13, i + 14, i + 15);
  }
  for (let i = 0; i < 16; i += 2) {
    P(i, i + 1, i + 16, i + 17, i + 32, i + 33, i + 48, i + 49, i + 64, i + 65, i + 80, i + 81, i + 96, i + 97, i + 112, i + 113);
  }
  if (needXor)
    for (let i = 0; i < 256; i++)
      x[outPos + i] ^= A2_BUF[i] ^ x[xPos + i] ^ x[yPos + i];
  else
    for (let i = 0; i < 256; i++)
      x[outPos + i] = A2_BUF[i] ^ x[xPos + i] ^ x[yPos + i];
  clean(A2_BUF);
}
function Hp(A, dkLen) {
  const A8 = u8(A);
  const T = new Uint32Array(1);
  const T8 = u8(T);
  T[0] = swap8IfBE(dkLen);
  if (dkLen <= 64)
    return blake2b.create({ dkLen }).update(T8).update(A8).digest();
  const out = new Uint8Array(dkLen);
  let V = blake2b.create({}).update(T8).update(A8).digest();
  let pos = 0;
  out.set(V.subarray(0, 32));
  pos += 32;
  for (; dkLen - pos > 64; pos += 32) {
    const Vh = blake2b.create({}).update(V);
    Vh.digestInto(V);
    Vh.destroy();
    out.set(V.subarray(0, 32), pos);
  }
  out.set(blake2b(V, { dkLen: dkLen - pos }), pos);
  clean(V, T);
  return out;
}
function indexAlpha(r, s, laneLen, segmentLen, index, randL, sameLane = false) {
  let area;
  if (r === 0) {
    if (s === 0)
      area = index - 1;
    else if (sameLane)
      area = s * segmentLen + index - 1;
    else
      area = s * segmentLen + (index == 0 ? -1 : 0);
  } else if (sameLane)
    area = laneLen - segmentLen + index - 1;
  else
    area = laneLen - segmentLen + (index == 0 ? -1 : 0);
  const startPos = r !== 0 && s !== ARGON2_SYNC_POINTS - 1 ? (s + 1) * segmentLen : 0;
  const rel = area - 1 - mul(area, mul(randL, randL).h).h;
  return (startPos + rel) % laneLen;
}
var maxUint32 = Math.pow(2, 32);
function isU32(num2) {
  return Number.isSafeInteger(num2) && num2 >= 0 && num2 < maxUint32;
}
function argon2Opts(opts) {
  const merged = {
    version: 19,
    dkLen: 32,
    maxmem: maxUint32 - 1,
    asyncTick: 10
  };
  for (let [k, v] of Object.entries(opts))
    if (v !== void 0)
      merged[k] = v;
  const { dkLen, p, m, t, version, onProgress, asyncTick } = merged;
  if (!isU32(dkLen) || dkLen < 4)
    throw new Error('"dkLen" must be 4..');
  if (!isU32(p) || p < 1 || p >= Math.pow(2, 24))
    throw new Error('"p" must be 1..2^24');
  if (!isU32(m))
    throw new Error('"m" must be 0..2^32');
  if (!isU32(t) || t < 1)
    throw new Error('"t" (iterations) must be 1..2^32');
  if (onProgress !== void 0 && typeof onProgress !== "function")
    throw new Error('"progressCb" must be a function');
  anumber(asyncTick, "asyncTick");
  if (!isU32(m) || m < 8 * p)
    throw new Error('"m" (memory) must be at least 8*p bytes');
  if (version !== 16 && version !== 19)
    throw new Error('"version" must be 0x10 or 0x13, got ' + version);
  return merged;
}
function argon2Init(password, salt, type, opts) {
  password = kdfInputToBytes(password, "password");
  salt = kdfInputToBytes(salt, "salt");
  if (!isU32(password.length))
    throw new Error('"password" must be less of length 1..4Gb');
  if (!isU32(salt.length) || salt.length < 8)
    throw new Error('"salt" must be of length 8..4Gb');
  if (!Object.values(AT).includes(type))
    throw new Error('"type" was invalid');
  let { p, dkLen, m, t, version, key, personalization, maxmem, onProgress, asyncTick } = argon2Opts(opts);
  key = abytesOrZero(key, "key");
  personalization = abytesOrZero(personalization, "personalization");
  const h = blake2b.create();
  const BUF = new Uint32Array(1);
  const BUF8 = u8(BUF);
  for (let item of [p, dkLen, m, t, version, type]) {
    BUF[0] = swap8IfBE(item);
    h.update(BUF8);
  }
  for (let i of [password, salt, key, personalization]) {
    BUF[0] = swap8IfBE(i.length);
    h.update(BUF8).update(i);
  }
  const H0 = new Uint32Array(18);
  const H0_8 = u8(H0);
  h.digestInto(H0_8);
  const lanes = p;
  const mP = 4 * p * Math.floor(m / (ARGON2_SYNC_POINTS * p));
  const laneLen = Math.floor(mP / p);
  const segmentLen = Math.floor(laneLen / ARGON2_SYNC_POINTS);
  const memUsed = mP * 1024;
  if (!isU32(maxmem))
    throw new Error('"maxmem" expected <2**32, got ' + maxmem);
  if (memUsed > maxmem)
    throw new Error('"maxmem" limit was hit: memUsed(mP*1024)=' + memUsed + ", maxmem=" + maxmem);
  const B = new Uint32Array(memUsed / 4);
  for (let l = 0; l < p; l++) {
    const i = 256 * laneLen * l;
    H0[17] = swap8IfBE(l);
    H0[16] = swap8IfBE(0);
    B.set(swap32IfBE(u32(Hp(H0, 1024))), i);
    H0[16] = swap8IfBE(1);
    B.set(swap32IfBE(u32(Hp(H0, 1024))), i + 256);
  }
  let perBlock = () => {
  };
  if (onProgress) {
    const totalBlock = t * ARGON2_SYNC_POINTS * p * segmentLen - 2 * p;
    const callbackPer = Math.max(Math.floor(totalBlock / 1e4), 1);
    let blockCnt = 0;
    perBlock = () => {
      blockCnt++;
      if (onProgress && (!(blockCnt % callbackPer) || blockCnt === totalBlock))
        onProgress(blockCnt / totalBlock);
    };
  }
  clean(BUF, H0);
  return { type, mP, p, t, version, B, laneLen, lanes, segmentLen, dkLen, perBlock, asyncTick };
}
function argon2Output(B, p, laneLen, dkLen) {
  const B_final = new Uint32Array(256);
  for (let l = 0; l < p; l++)
    for (let j = 0; j < 256; j++)
      B_final[j] ^= B[256 * (laneLen * l + laneLen - 1) + j];
  const res = Hp(swap32IfBE(B_final), dkLen);
  clean(B, B_final);
  return res;
}
function processBlock(B, address, l, r, s, index, laneLen, segmentLen, lanes, offset, prev, dataIndependent, needXor) {
  if (offset % laneLen)
    prev = offset - 1;
  let randL, randH;
  if (dataIndependent) {
    let i128 = index % 128;
    if (i128 === 0) {
      address[256 + 12]++;
      block(address, 256, 2 * 256, 0, false);
      block(address, 0, 2 * 256, 0, false);
    }
    randL = address[2 * i128];
    randH = address[2 * i128 + 1];
  } else {
    const T = 256 * prev;
    randL = B[T];
    randH = B[T + 1];
  }
  const refLane = r === 0 && s === 0 ? l : randH % lanes;
  const refPos = indexAlpha(r, s, laneLen, segmentLen, index, randL, refLane == l);
  const refBlock = laneLen * refLane + refPos;
  block(B, 256 * prev, 256 * refBlock, offset * 256, needXor);
}
async function argon2Async(type, password, salt, opts) {
  const { mP, p, t, version, B, laneLen, lanes, segmentLen, dkLen, perBlock, asyncTick } = argon2Init(password, salt, type, opts);
  const address = new Uint32Array(3 * 256);
  address[256 + 6] = mP;
  address[256 + 8] = t;
  address[256 + 10] = type;
  let ts = Date.now();
  for (let r = 0; r < t; r++) {
    const needXor = r !== 0 && version === 19;
    address[256 + 0] = r;
    for (let s = 0; s < ARGON2_SYNC_POINTS; s++) {
      address[256 + 4] = s;
      const dataIndependent = type == AT.Argon2i || type == AT.Argon2id && r === 0 && s < 2;
      for (let l = 0; l < p; l++) {
        address[256 + 2] = l;
        address[256 + 12] = 0;
        let startPos = 0;
        if (r === 0 && s === 0) {
          startPos = 2;
          if (dataIndependent) {
            address[256 + 12]++;
            block(address, 256, 2 * 256, 0, false);
            block(address, 0, 2 * 256, 0, false);
          }
        }
        let offset = l * laneLen + s * segmentLen + startPos;
        let prev = offset % laneLen ? offset - 1 : offset + laneLen - 1;
        for (let index = startPos; index < segmentLen; index++, offset++, prev++) {
          perBlock();
          processBlock(B, address, l, r, s, index, laneLen, segmentLen, lanes, offset, prev, dataIndependent, needXor);
          const diff = Date.now() - ts;
          if (!(diff >= 0 && diff < asyncTick)) {
            await nextTick();
            ts += diff;
          }
        }
      }
    }
  }
  clean(address);
  return argon2Output(B, p, laneLen, dkLen);
}
var argon2idAsync = (password, salt, opts) => argon2Async(AT.Argon2id, password, salt, opts);

// node_modules/@noble/ciphers/utils.js
function isBytes2(a) {
  return a instanceof Uint8Array || ArrayBuffer.isView(a) && a.constructor.name === "Uint8Array" && "BYTES_PER_ELEMENT" in a && a.BYTES_PER_ELEMENT === 1;
}
function abool(b) {
  if (typeof b !== "boolean")
    throw new TypeError(`boolean expected, not ${b}`);
}
function anumber2(n) {
  if (typeof n !== "number")
    throw new TypeError("number expected, got " + typeof n);
  if (!Number.isSafeInteger(n) || n < 0)
    throw new RangeError("positive integer expected, got " + n);
}
function abytes2(value, length, title = "") {
  const bytes6 = isBytes2(value);
  const len = value?.length;
  const needsLen = length !== void 0;
  if (!bytes6 || needsLen && len !== length) {
    const prefix3 = title && `"${title}" `;
    const ofLen = needsLen ? ` of length ${length}` : "";
    const got = bytes6 ? `length=${len}` : `type=${typeof value}`;
    const message2 = prefix3 + "expected Uint8Array" + ofLen + ", got " + got;
    if (!bytes6)
      throw new TypeError(message2);
    throw new RangeError(message2);
  }
  return value;
}
function aexists2(instance, checkFinished = true) {
  if (instance.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (checkFinished && instance.finished)
    throw new Error("Hash#digest() has already been called");
}
function aoutput2(out, instance, onlyAligned = false) {
  abytes2(out, void 0, "output");
  const min = instance.outputLen;
  if (out.length < min) {
    throw new RangeError("digestInto() expects output buffer of length at least " + min);
  }
  if (onlyAligned && !isAligned32(out))
    throw new Error("invalid output, must be aligned");
}
function u82(arr) {
  return new Uint8Array(arr.buffer, arr.byteOffset, arr.byteLength);
}
function u322(arr) {
  return new Uint32Array(arr.buffer, arr.byteOffset, Math.floor(arr.byteLength / 4));
}
function clean2(...arrays) {
  for (let i = 0; i < arrays.length; i++) {
    arrays[i].fill(0);
  }
}
function createView2(arr) {
  return new DataView(arr.buffer, arr.byteOffset, arr.byteLength);
}
var isLE2 = /* @__PURE__ */ (() => new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68)();
var byteSwap2 = (word) => word << 24 & 4278190080 | word << 8 & 16711680 | word >>> 8 & 65280 | word >>> 24 & 255;
var swap8IfBE2 = isLE2 ? (n) => n : (n) => byteSwap2(n) >>> 0;
var byteSwap322 = (arr) => {
  for (let i = 0; i < arr.length; i++)
    arr[i] = byteSwap2(arr[i]);
  return arr;
};
var swap32IfBE2 = isLE2 ? (u) => u : byteSwap322;
var hasHexBuiltin2 = /* @__PURE__ */ (() => (
  // @ts-ignore
  typeof Uint8Array.from([]).toHex === "function" && typeof Uint8Array.fromHex === "function"
))();
var hexes2 = /* @__PURE__ */ Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, "0"));
function bytesToHex2(bytes6) {
  abytes2(bytes6);
  if (hasHexBuiltin2)
    return bytes6.toHex();
  let hex11 = "";
  for (let i = 0; i < bytes6.length; i++) {
    hex11 += hexes2[bytes6[i]];
  }
  return hex11;
}
var asciis2 = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function asciiToBase162(ch) {
  if (ch >= asciis2._0 && ch <= asciis2._9)
    return ch - asciis2._0;
  if (ch >= asciis2.A && ch <= asciis2.F)
    return ch - (asciis2.A - 10);
  if (ch >= asciis2.a && ch <= asciis2.f)
    return ch - (asciis2.a - 10);
  return;
}
function hexToBytes2(hex11) {
  if (typeof hex11 !== "string")
    throw new TypeError("hex string expected, got " + typeof hex11);
  if (hasHexBuiltin2) {
    try {
      return Uint8Array.fromHex(hex11);
    } catch (error) {
      if (error instanceof SyntaxError)
        throw new RangeError(error.message);
      throw error;
    }
  }
  const hl = hex11.length;
  const al = hl / 2;
  if (hl % 2)
    throw new RangeError("hex string expected, got unpadded hex of length " + hl);
  const array = new Uint8Array(al);
  for (let ai = 0, hi = 0; ai < al; ai++, hi += 2) {
    const n1 = asciiToBase162(hex11.charCodeAt(hi));
    const n2 = asciiToBase162(hex11.charCodeAt(hi + 1));
    if (n1 === void 0 || n2 === void 0) {
      const char = hex11[hi] + hex11[hi + 1];
      throw new RangeError('hex string expected, got non-hex character "' + char + '" at index ' + hi);
    }
    array[ai] = n1 * 16 + n2;
  }
  return array;
}
function hexToNumber(hex11) {
  if (typeof hex11 !== "string")
    throw new TypeError("hex string expected, got " + typeof hex11);
  return BigInt(hex11 === "" ? "0" : "0x" + hex11);
}
function bytesToNumberBE(bytes6) {
  return hexToNumber(bytesToHex2(bytes6));
}
function numberToBytesBE(n, len) {
  if (typeof n === "number")
    anumber2(n);
  else if (typeof n !== "bigint")
    throw new TypeError(`number or bigint expected, got ${typeof n}`);
  anumber2(len);
  return hexToBytes2(n.toString(16).padStart(len * 2, "0"));
}
function overlapBytes(a, b) {
  if (!a.byteLength || !b.byteLength)
    return false;
  return a.buffer === b.buffer && // best we can do, may fail with an obscure Proxy
  a.byteOffset < b.byteOffset + b.byteLength && // a starts before b end
  b.byteOffset < a.byteOffset + a.byteLength;
}
function complexOverlapBytes(input, output) {
  if (overlapBytes(input, output) && input.byteOffset < output.byteOffset)
    throw new Error("complex overlap of input and output is not supported");
}
function checkOpts2(defaults, opts) {
  if (opts == null || typeof opts !== "object")
    throw new Error("options must be defined");
  const merged = Object.assign(defaults, opts);
  return merged;
}
function equalBytes(a, b) {
  if (a.length !== b.length)
    return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++)
    diff |= a[i] ^ b[i];
  return diff === 0;
}
function wrapMacConstructor(keyLen, macCons, fromMsg) {
  const mac = macCons;
  const getArgs = fromMsg || (() => []);
  const macC = (msg, key) => mac(key, ...getArgs(msg)).update(msg).digest();
  const tmp = mac(new Uint8Array(keyLen), ...getArgs(new Uint8Array(0)));
  macC.outputLen = tmp.outputLen;
  macC.blockLen = tmp.blockLen;
  macC.create = (key, ...args) => mac(key, ...args);
  return macC;
}
var wrapCipher = /* @__NO_SIDE_EFFECTS__ */ (params, constructor) => {
  function wrappedCipher(key, ...args) {
    abytes2(key, void 0, "key");
    if (params.nonceLength !== void 0) {
      const nonce = args[0];
      abytes2(nonce, params.varSizeNonce ? void 0 : params.nonceLength, "nonce");
    }
    const tagl = params.tagLength;
    if (tagl && args[1] !== void 0)
      abytes2(args[1], void 0, "AAD");
    const cipher = constructor(key, ...args);
    const checkOutput = (fnLength, output) => {
      if (output !== void 0) {
        if (fnLength !== 2)
          throw new Error("cipher output not supported");
        abytes2(output, void 0, "output");
      }
    };
    let called = false;
    const wrCipher = {
      encrypt(data, output) {
        if (called)
          throw new Error("cannot encrypt() twice with same key + nonce");
        called = true;
        abytes2(data);
        checkOutput(cipher.encrypt.length, output);
        return cipher.encrypt(data, output);
      },
      decrypt(data, output) {
        abytes2(data);
        if (tagl && data.length < tagl)
          throw new Error('"ciphertext" expected length bigger than tagLength=' + tagl);
        checkOutput(cipher.decrypt.length, output);
        return cipher.decrypt(data, output);
      }
    };
    return wrCipher;
  }
  Object.assign(wrappedCipher, params);
  return wrappedCipher;
};
function getOutput(expectedLength, out, onlyAligned = true) {
  if (out === void 0)
    return new Uint8Array(expectedLength);
  abytes2(out, void 0, "output");
  if (out.length !== expectedLength)
    throw new Error('"output" expected Uint8Array of length ' + expectedLength + ", got: " + out.length);
  if (onlyAligned && !isAligned32(out))
    throw new Error("invalid output, must be aligned");
  return out;
}
function u64Lengths(dataLength, aadLength, isLE3) {
  anumber2(dataLength);
  anumber2(aadLength);
  abool(isLE3);
  const num2 = new Uint8Array(16);
  const view = createView2(num2);
  view.setBigUint64(0, BigInt(aadLength), isLE3);
  view.setBigUint64(8, BigInt(dataLength), isLE3);
  return num2;
}
function isAligned32(bytes6) {
  return bytes6.byteOffset % 4 === 0;
}
function copyBytes(bytes6) {
  return Uint8Array.from(abytes2(bytes6));
}

// node_modules/@noble/ciphers/_arx.js
var encodeStr = (str) => Uint8Array.from(str.split(""), (c) => c.charCodeAt(0));
var sigma16_32 = /* @__PURE__ */ (() => swap32IfBE2(u322(encodeStr("expand 16-byte k"))))();
var sigma32_32 = /* @__PURE__ */ (() => swap32IfBE2(u322(encodeStr("expand 32-byte k"))))();
function rotl(a, b) {
  return a << b | a >>> 32 - b;
}
var BLOCK_LEN = 64;
var BLOCK_LEN32 = 16;
var MAX_COUNTER = /* @__PURE__ */ (() => 2 ** 32 - 1)();
var U32_EMPTY = /* @__PURE__ */ Uint32Array.of();
function runCipher(core, sigma, key, nonce, data, output, counter, rounds) {
  const len = data.length;
  const block2 = new Uint8Array(BLOCK_LEN);
  const b32 = u322(block2);
  const isAligned = isLE2 && isAligned32(data) && isAligned32(output);
  const d32 = isAligned ? u322(data) : U32_EMPTY;
  const o32 = isAligned ? u322(output) : U32_EMPTY;
  if (!isLE2) {
    for (let pos = 0; pos < len; counter++) {
      core(sigma, key, nonce, b32, counter, rounds);
      swap32IfBE2(b32);
      if (counter >= MAX_COUNTER)
        throw new Error("arx: counter overflow");
      const take = Math.min(BLOCK_LEN, len - pos);
      for (let j = 0, posj; j < take; j++) {
        posj = pos + j;
        output[posj] = data[posj] ^ block2[j];
      }
      pos += take;
    }
    return;
  }
  for (let pos = 0; pos < len; counter++) {
    core(sigma, key, nonce, b32, counter, rounds);
    if (counter >= MAX_COUNTER)
      throw new Error("arx: counter overflow");
    const take = Math.min(BLOCK_LEN, len - pos);
    if (isAligned && take === BLOCK_LEN) {
      const pos32 = pos / 4;
      if (pos % 4 !== 0)
        throw new Error("arx: invalid block position");
      for (let j = 0, posj; j < BLOCK_LEN32; j++) {
        posj = pos32 + j;
        o32[posj] = d32[posj] ^ b32[j];
      }
      pos += BLOCK_LEN;
      continue;
    }
    for (let j = 0, posj; j < take; j++) {
      posj = pos + j;
      output[posj] = data[posj] ^ block2[j];
    }
    pos += take;
  }
}
function createCipher(core, opts) {
  const { allowShortKeys, extendNonceFn, counterLength, counterRight, rounds } = checkOpts2({ allowShortKeys: false, counterLength: 8, counterRight: false, rounds: 20 }, opts);
  if (typeof core !== "function")
    throw new Error("core must be a function");
  anumber2(counterLength);
  anumber2(rounds);
  abool(counterRight);
  abool(allowShortKeys);
  return (key, nonce, data, output, counter = 0) => {
    abytes2(key, void 0, "key");
    abytes2(nonce, void 0, "nonce");
    abytes2(data, void 0, "data");
    const len = data.length;
    output = getOutput(len, output, false);
    anumber2(counter);
    if (counter < 0 || counter >= MAX_COUNTER)
      throw new Error("arx: counter overflow");
    const toClean = [];
    let l = key.length;
    let k;
    let sigma;
    if (l === 32) {
      toClean.push(k = copyBytes(key));
      sigma = sigma32_32;
    } else if (l === 16 && allowShortKeys) {
      k = new Uint8Array(32);
      k.set(key);
      k.set(key, 16);
      sigma = sigma16_32;
      toClean.push(k);
    } else {
      abytes2(key, 32, "arx key");
      throw new Error("invalid key size");
    }
    if (!isLE2 || !isAligned32(nonce))
      toClean.push(nonce = copyBytes(nonce));
    let k32 = u322(k);
    if (extendNonceFn) {
      if (nonce.length !== 24)
        throw new Error(`arx: extended nonce must be 24 bytes`);
      const n16 = nonce.subarray(0, 16);
      if (isLE2)
        extendNonceFn(sigma, k32, u322(n16), k32);
      else {
        const sigmaRaw = swap32IfBE2(Uint32Array.from(sigma));
        extendNonceFn(sigmaRaw, k32, u322(n16), k32);
        clean2(sigmaRaw);
        swap32IfBE2(k32);
      }
      nonce = nonce.subarray(16);
    } else if (!isLE2)
      swap32IfBE2(k32);
    const nonceNcLen = 16 - counterLength;
    if (nonceNcLen !== nonce.length)
      throw new Error(`arx: nonce must be ${nonceNcLen} or 16 bytes`);
    if (nonceNcLen !== 12) {
      const nc = new Uint8Array(12);
      nc.set(nonce, counterRight ? 0 : 12 - nonce.length);
      nonce = nc;
      toClean.push(nonce);
    }
    const n32 = swap32IfBE2(u322(nonce));
    try {
      runCipher(core, sigma, k32, n32, data, output, counter, rounds);
      return output;
    } finally {
      clean2(...toClean);
    }
  };
}

// node_modules/@noble/ciphers/_poly1305.js
function u8to16(a, i) {
  return a[i++] & 255 | (a[i++] & 255) << 8;
}
var Poly1305 = class {
  blockLen = 16;
  outputLen = 16;
  buffer = new Uint8Array(16);
  r = new Uint16Array(10);
  // Allocating 1 array with .subarray() here is slower than 3
  h = new Uint16Array(10);
  pad = new Uint16Array(8);
  pos = 0;
  finished = false;
  destroyed = false;
  // Can be speed-up using BigUint64Array, at the cost of complexity
  constructor(key) {
    key = copyBytes(abytes2(key, 32, "key"));
    const t0 = u8to16(key, 0);
    const t1 = u8to16(key, 2);
    const t2 = u8to16(key, 4);
    const t3 = u8to16(key, 6);
    const t4 = u8to16(key, 8);
    const t5 = u8to16(key, 10);
    const t6 = u8to16(key, 12);
    const t7 = u8to16(key, 14);
    this.r[0] = t0 & 8191;
    this.r[1] = (t0 >>> 13 | t1 << 3) & 8191;
    this.r[2] = (t1 >>> 10 | t2 << 6) & 7939;
    this.r[3] = (t2 >>> 7 | t3 << 9) & 8191;
    this.r[4] = (t3 >>> 4 | t4 << 12) & 255;
    this.r[5] = t4 >>> 1 & 8190;
    this.r[6] = (t4 >>> 14 | t5 << 2) & 8191;
    this.r[7] = (t5 >>> 11 | t6 << 5) & 8065;
    this.r[8] = (t6 >>> 8 | t7 << 8) & 8191;
    this.r[9] = t7 >>> 5 & 127;
    for (let i = 0; i < 8; i++)
      this.pad[i] = u8to16(key, 16 + 2 * i);
  }
  process(data, offset, isLast = false) {
    const hibit = isLast ? 0 : 1 << 11;
    const { h, r } = this;
    const r0 = r[0];
    const r1 = r[1];
    const r2 = r[2];
    const r3 = r[3];
    const r4 = r[4];
    const r5 = r[5];
    const r6 = r[6];
    const r7 = r[7];
    const r8 = r[8];
    const r9 = r[9];
    const t0 = u8to16(data, offset + 0);
    const t1 = u8to16(data, offset + 2);
    const t2 = u8to16(data, offset + 4);
    const t3 = u8to16(data, offset + 6);
    const t4 = u8to16(data, offset + 8);
    const t5 = u8to16(data, offset + 10);
    const t6 = u8to16(data, offset + 12);
    const t7 = u8to16(data, offset + 14);
    let h0 = h[0] + (t0 & 8191);
    let h1 = h[1] + ((t0 >>> 13 | t1 << 3) & 8191);
    let h2 = h[2] + ((t1 >>> 10 | t2 << 6) & 8191);
    let h3 = h[3] + ((t2 >>> 7 | t3 << 9) & 8191);
    let h4 = h[4] + ((t3 >>> 4 | t4 << 12) & 8191);
    let h5 = h[5] + (t4 >>> 1 & 8191);
    let h6 = h[6] + ((t4 >>> 14 | t5 << 2) & 8191);
    let h7 = h[7] + ((t5 >>> 11 | t6 << 5) & 8191);
    let h8 = h[8] + ((t6 >>> 8 | t7 << 8) & 8191);
    let h9 = h[9] + (t7 >>> 5 | hibit);
    let c = 0;
    let d0 = c + h0 * r0 + h1 * (5 * r9) + h2 * (5 * r8) + h3 * (5 * r7) + h4 * (5 * r6);
    c = d0 >>> 13;
    d0 &= 8191;
    d0 += h5 * (5 * r5) + h6 * (5 * r4) + h7 * (5 * r3) + h8 * (5 * r2) + h9 * (5 * r1);
    c += d0 >>> 13;
    d0 &= 8191;
    let d1 = c + h0 * r1 + h1 * r0 + h2 * (5 * r9) + h3 * (5 * r8) + h4 * (5 * r7);
    c = d1 >>> 13;
    d1 &= 8191;
    d1 += h5 * (5 * r6) + h6 * (5 * r5) + h7 * (5 * r4) + h8 * (5 * r3) + h9 * (5 * r2);
    c += d1 >>> 13;
    d1 &= 8191;
    let d2 = c + h0 * r2 + h1 * r1 + h2 * r0 + h3 * (5 * r9) + h4 * (5 * r8);
    c = d2 >>> 13;
    d2 &= 8191;
    d2 += h5 * (5 * r7) + h6 * (5 * r6) + h7 * (5 * r5) + h8 * (5 * r4) + h9 * (5 * r3);
    c += d2 >>> 13;
    d2 &= 8191;
    let d3 = c + h0 * r3 + h1 * r2 + h2 * r1 + h3 * r0 + h4 * (5 * r9);
    c = d3 >>> 13;
    d3 &= 8191;
    d3 += h5 * (5 * r8) + h6 * (5 * r7) + h7 * (5 * r6) + h8 * (5 * r5) + h9 * (5 * r4);
    c += d3 >>> 13;
    d3 &= 8191;
    let d4 = c + h0 * r4 + h1 * r3 + h2 * r2 + h3 * r1 + h4 * r0;
    c = d4 >>> 13;
    d4 &= 8191;
    d4 += h5 * (5 * r9) + h6 * (5 * r8) + h7 * (5 * r7) + h8 * (5 * r6) + h9 * (5 * r5);
    c += d4 >>> 13;
    d4 &= 8191;
    let d5 = c + h0 * r5 + h1 * r4 + h2 * r3 + h3 * r2 + h4 * r1;
    c = d5 >>> 13;
    d5 &= 8191;
    d5 += h5 * r0 + h6 * (5 * r9) + h7 * (5 * r8) + h8 * (5 * r7) + h9 * (5 * r6);
    c += d5 >>> 13;
    d5 &= 8191;
    let d6 = c + h0 * r6 + h1 * r5 + h2 * r4 + h3 * r3 + h4 * r2;
    c = d6 >>> 13;
    d6 &= 8191;
    d6 += h5 * r1 + h6 * r0 + h7 * (5 * r9) + h8 * (5 * r8) + h9 * (5 * r7);
    c += d6 >>> 13;
    d6 &= 8191;
    let d7 = c + h0 * r7 + h1 * r6 + h2 * r5 + h3 * r4 + h4 * r3;
    c = d7 >>> 13;
    d7 &= 8191;
    d7 += h5 * r2 + h6 * r1 + h7 * r0 + h8 * (5 * r9) + h9 * (5 * r8);
    c += d7 >>> 13;
    d7 &= 8191;
    let d8 = c + h0 * r8 + h1 * r7 + h2 * r6 + h3 * r5 + h4 * r4;
    c = d8 >>> 13;
    d8 &= 8191;
    d8 += h5 * r3 + h6 * r2 + h7 * r1 + h8 * r0 + h9 * (5 * r9);
    c += d8 >>> 13;
    d8 &= 8191;
    let d9 = c + h0 * r9 + h1 * r8 + h2 * r7 + h3 * r6 + h4 * r5;
    c = d9 >>> 13;
    d9 &= 8191;
    d9 += h5 * r4 + h6 * r3 + h7 * r2 + h8 * r1 + h9 * r0;
    c += d9 >>> 13;
    d9 &= 8191;
    c = (c << 2) + c | 0;
    c = c + d0 | 0;
    d0 = c & 8191;
    c = c >>> 13;
    d1 += c;
    h[0] = d0;
    h[1] = d1;
    h[2] = d2;
    h[3] = d3;
    h[4] = d4;
    h[5] = d5;
    h[6] = d6;
    h[7] = d7;
    h[8] = d8;
    h[9] = d9;
  }
  finalize() {
    const { h, pad } = this;
    const g = new Uint16Array(10);
    let c = h[1] >>> 13;
    h[1] &= 8191;
    for (let i = 2; i < 10; i++) {
      h[i] += c;
      c = h[i] >>> 13;
      h[i] &= 8191;
    }
    h[0] += c * 5;
    c = h[0] >>> 13;
    h[0] &= 8191;
    h[1] += c;
    c = h[1] >>> 13;
    h[1] &= 8191;
    h[2] += c;
    g[0] = h[0] + 5;
    c = g[0] >>> 13;
    g[0] &= 8191;
    for (let i = 1; i < 10; i++) {
      g[i] = h[i] + c;
      c = g[i] >>> 13;
      g[i] &= 8191;
    }
    g[9] -= 1 << 13;
    let mask = (c ^ 1) - 1;
    for (let i = 0; i < 10; i++)
      g[i] &= mask;
    mask = ~mask;
    for (let i = 0; i < 10; i++)
      h[i] = h[i] & mask | g[i];
    h[0] = (h[0] | h[1] << 13) & 65535;
    h[1] = (h[1] >>> 3 | h[2] << 10) & 65535;
    h[2] = (h[2] >>> 6 | h[3] << 7) & 65535;
    h[3] = (h[3] >>> 9 | h[4] << 4) & 65535;
    h[4] = (h[4] >>> 12 | h[5] << 1 | h[6] << 14) & 65535;
    h[5] = (h[6] >>> 2 | h[7] << 11) & 65535;
    h[6] = (h[7] >>> 5 | h[8] << 8) & 65535;
    h[7] = (h[8] >>> 8 | h[9] << 5) & 65535;
    let f = h[0] + pad[0];
    h[0] = f & 65535;
    for (let i = 1; i < 8; i++) {
      f = (h[i] + pad[i] | 0) + (f >>> 16) | 0;
      h[i] = f & 65535;
    }
    clean2(g);
  }
  update(data) {
    aexists2(this);
    abytes2(data);
    data = copyBytes(data);
    const { buffer, blockLen } = this;
    const len = data.length;
    for (let pos = 0; pos < len; ) {
      const take = Math.min(blockLen - this.pos, len - pos);
      if (take === blockLen) {
        for (; blockLen <= len - pos; pos += blockLen)
          this.process(data, pos);
        continue;
      }
      buffer.set(data.subarray(pos, pos + take), this.pos);
      this.pos += take;
      pos += take;
      if (this.pos === blockLen) {
        this.process(buffer, 0, false);
        this.pos = 0;
      }
    }
    return this;
  }
  destroy() {
    this.destroyed = true;
    clean2(this.h, this.r, this.buffer, this.pad);
  }
  digestInto(out) {
    aexists2(this);
    aoutput2(out, this);
    this.finished = true;
    const { buffer, h } = this;
    let { pos } = this;
    if (pos) {
      buffer[pos++] = 1;
      for (; pos < 16; pos++)
        buffer[pos] = 0;
      this.process(buffer, 0, true);
    }
    this.finalize();
    let opos = 0;
    for (let i = 0; i < 8; i++) {
      out[opos++] = h[i] >>> 0;
      out[opos++] = h[i] >>> 8;
    }
  }
  digest() {
    const { buffer, outputLen } = this;
    this.digestInto(buffer);
    const res = buffer.slice(0, outputLen);
    this.destroy();
    return res;
  }
};
var poly1305 = /* @__PURE__ */ wrapMacConstructor(32, (key) => new Poly1305(key));

// node_modules/@noble/ciphers/chacha.js
function chachaCore(s, k, n, out, cnt, rounds = 20) {
  let y00 = s[0], y01 = s[1], y02 = s[2], y03 = s[3], y04 = k[0], y05 = k[1], y06 = k[2], y07 = k[3], y08 = k[4], y09 = k[5], y10 = k[6], y11 = k[7], y12 = cnt, y13 = n[0], y14 = n[1], y15 = n[2];
  let x00 = y00, x01 = y01, x02 = y02, x03 = y03, x04 = y04, x05 = y05, x06 = y06, x07 = y07, x08 = y08, x09 = y09, x10 = y10, x11 = y11, x12 = y12, x13 = y13, x14 = y14, x15 = y15;
  for (let r = 0; r < rounds; r += 2) {
    x00 = x00 + x04 | 0;
    x12 = rotl(x12 ^ x00, 16);
    x08 = x08 + x12 | 0;
    x04 = rotl(x04 ^ x08, 12);
    x00 = x00 + x04 | 0;
    x12 = rotl(x12 ^ x00, 8);
    x08 = x08 + x12 | 0;
    x04 = rotl(x04 ^ x08, 7);
    x01 = x01 + x05 | 0;
    x13 = rotl(x13 ^ x01, 16);
    x09 = x09 + x13 | 0;
    x05 = rotl(x05 ^ x09, 12);
    x01 = x01 + x05 | 0;
    x13 = rotl(x13 ^ x01, 8);
    x09 = x09 + x13 | 0;
    x05 = rotl(x05 ^ x09, 7);
    x02 = x02 + x06 | 0;
    x14 = rotl(x14 ^ x02, 16);
    x10 = x10 + x14 | 0;
    x06 = rotl(x06 ^ x10, 12);
    x02 = x02 + x06 | 0;
    x14 = rotl(x14 ^ x02, 8);
    x10 = x10 + x14 | 0;
    x06 = rotl(x06 ^ x10, 7);
    x03 = x03 + x07 | 0;
    x15 = rotl(x15 ^ x03, 16);
    x11 = x11 + x15 | 0;
    x07 = rotl(x07 ^ x11, 12);
    x03 = x03 + x07 | 0;
    x15 = rotl(x15 ^ x03, 8);
    x11 = x11 + x15 | 0;
    x07 = rotl(x07 ^ x11, 7);
    x00 = x00 + x05 | 0;
    x15 = rotl(x15 ^ x00, 16);
    x10 = x10 + x15 | 0;
    x05 = rotl(x05 ^ x10, 12);
    x00 = x00 + x05 | 0;
    x15 = rotl(x15 ^ x00, 8);
    x10 = x10 + x15 | 0;
    x05 = rotl(x05 ^ x10, 7);
    x01 = x01 + x06 | 0;
    x12 = rotl(x12 ^ x01, 16);
    x11 = x11 + x12 | 0;
    x06 = rotl(x06 ^ x11, 12);
    x01 = x01 + x06 | 0;
    x12 = rotl(x12 ^ x01, 8);
    x11 = x11 + x12 | 0;
    x06 = rotl(x06 ^ x11, 7);
    x02 = x02 + x07 | 0;
    x13 = rotl(x13 ^ x02, 16);
    x08 = x08 + x13 | 0;
    x07 = rotl(x07 ^ x08, 12);
    x02 = x02 + x07 | 0;
    x13 = rotl(x13 ^ x02, 8);
    x08 = x08 + x13 | 0;
    x07 = rotl(x07 ^ x08, 7);
    x03 = x03 + x04 | 0;
    x14 = rotl(x14 ^ x03, 16);
    x09 = x09 + x14 | 0;
    x04 = rotl(x04 ^ x09, 12);
    x03 = x03 + x04 | 0;
    x14 = rotl(x14 ^ x03, 8);
    x09 = x09 + x14 | 0;
    x04 = rotl(x04 ^ x09, 7);
  }
  let oi = 0;
  out[oi++] = y00 + x00 | 0;
  out[oi++] = y01 + x01 | 0;
  out[oi++] = y02 + x02 | 0;
  out[oi++] = y03 + x03 | 0;
  out[oi++] = y04 + x04 | 0;
  out[oi++] = y05 + x05 | 0;
  out[oi++] = y06 + x06 | 0;
  out[oi++] = y07 + x07 | 0;
  out[oi++] = y08 + x08 | 0;
  out[oi++] = y09 + x09 | 0;
  out[oi++] = y10 + x10 | 0;
  out[oi++] = y11 + x11 | 0;
  out[oi++] = y12 + x12 | 0;
  out[oi++] = y13 + x13 | 0;
  out[oi++] = y14 + x14 | 0;
  out[oi++] = y15 + x15 | 0;
}
var chacha20 = /* @__PURE__ */ createCipher(chachaCore, {
  counterRight: false,
  counterLength: 4,
  allowShortKeys: false
});
var ZEROS16 = /* @__PURE__ */ new Uint8Array(16);
var updatePadded = (h, msg) => {
  h.update(msg);
  const leftover = msg.length % 16;
  if (leftover)
    h.update(ZEROS16.subarray(leftover));
};
var ZEROS32 = /* @__PURE__ */ new Uint8Array(32);
function computeTag(fn, key, nonce, ciphertext, AAD2) {
  if (AAD2 !== void 0)
    abytes2(AAD2, void 0, "AAD");
  const authKey = fn(key, nonce, ZEROS32);
  const lengths = u64Lengths(ciphertext.length, AAD2 ? AAD2.length : 0, true);
  const h = poly1305.create(authKey);
  if (AAD2)
    updatePadded(h, AAD2);
  updatePadded(h, ciphertext);
  h.update(lengths);
  const res = h.digest();
  clean2(authKey, lengths);
  return res;
}
var _poly1305_aead = (xorStream) => (key, nonce, AAD2) => {
  const tagLength = 16;
  return {
    encrypt(plaintext, output) {
      const plength = plaintext.length;
      output = getOutput(plength + tagLength, output, false);
      output.set(plaintext);
      const oPlain = output.subarray(0, -tagLength);
      xorStream(key, nonce, oPlain, oPlain, 1);
      const tag = computeTag(xorStream, key, nonce, oPlain, AAD2);
      output.set(tag, plength);
      clean2(tag);
      return output;
    },
    decrypt(ciphertext, output) {
      output = getOutput(ciphertext.length - tagLength, output, false);
      const data = ciphertext.subarray(0, -tagLength);
      const passedTag = ciphertext.subarray(-tagLength);
      const tag = computeTag(xorStream, key, nonce, data, AAD2);
      if (!equalBytes(passedTag, tag)) {
        clean2(tag);
        throw new Error("invalid tag");
      }
      output.set(ciphertext.subarray(0, -tagLength));
      xorStream(key, nonce, output, output, 1);
      clean2(tag);
      return output;
    }
  };
};
var chacha20poly1305 = /* @__PURE__ */ wrapCipher(
  { blockSize: 64, nonceLength: 12, tagLength: 16 },
  /* @__PURE__ */ _poly1305_aead(chacha20)
);

// src/protocol-constants.js
var NEURAI_TEST_VAULT_AAD_V1 = "Neurai/NIP045/testnet-wallet/vault/v1";

// src/vault.js
var utf8 = new TextEncoder();
var decoder = new TextDecoder("utf-8", { fatal: true });
var VAULT_AAD = utf8.encode(NEURAI_TEST_VAULT_AAD_V1);
var MEMORY_KIB = 64 * 1024;
var MAX_CIPHERTEXT = 16 * 1024 * 1024;
function bytesToHex3(bytes6) {
  return Array.from(bytes6, (byte) => byte.toString(16).padStart(2, "0")).join("");
}
function hexToBytes3(hex11, length, name) {
  if (typeof hex11 !== "string" || !/^(?:[0-9a-f]{2})+$/i.test(hex11) || length !== null && hex11.length !== length * 2) {
    throw new TypeError(`invalid wallet vault ${name}`);
  }
  return Uint8Array.from(hex11.match(/../g), (pair) => parseInt(pair, 16));
}
function passwordBytes(password) {
  const bytes6 = typeof password === "string" ? utf8.encode(password) : password;
  if (!(bytes6 instanceof Uint8Array) || bytes6.length === 0) {
    throw new TypeError("nonempty wallet password required");
  }
  return bytes6;
}
function canonicalJson(value) {
  if (Array.isArray(value)) return value.map(canonicalJson);
  if (value && typeof value === "object" && !(value instanceof Uint8Array)) {
    return Object.fromEntries(Object.keys(value).sort().map((key) => [key, canonicalJson(value[key])]));
  }
  return value;
}
async function deriveKey(password, salt) {
  const key = await argon2idAsync(
    passwordBytes(password),
    salt,
    { t: 3, m: MEMORY_KIB, p: 1, dkLen: 32, maxmem: MEMORY_KIB * 1024 }
  );
  return key;
}
async function sealVault(payload, password) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new TypeError("wallet vault payload must be an object");
  }
  if (!globalThis.crypto?.getRandomValues) {
    throw new Error("secure browser randomness is required");
  }
  const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
  const nonce = globalThis.crypto.getRandomValues(new Uint8Array(12));
  const plaintext = utf8.encode(JSON.stringify(canonicalJson(payload)));
  if (plaintext.length > MAX_CIPHERTEXT - 16) throw new RangeError("wallet vault payload too large");
  const key = await deriveKey(password, salt);
  try {
    const ciphertext = chacha20poly1305(key, nonce, VAULT_AAD).encrypt(plaintext);
    return JSON.stringify({
      version: 1,
      kdf: "argon2id",
      memory_kib: MEMORY_KIB,
      passes: 3,
      lanes: 1,
      salt: bytesToHex3(salt),
      nonce: bytesToHex3(nonce),
      ciphertext: bytesToHex3(ciphertext)
    }) + "\n";
  } finally {
    key.fill(0);
    plaintext.fill(0);
  }
}
async function openVault(encoded, password) {
  const raw = encoded instanceof Uint8Array ? decoder.decode(encoded) : encoded;
  if (typeof raw !== "string" || raw.length > MAX_CIPHERTEXT * 2 + 1024) {
    throw new TypeError("invalid wallet vault JSON");
  }
  const envelope = JSON.parse(raw);
  if (!envelope || typeof envelope !== "object" || Array.isArray(envelope) || envelope.version !== 1 || envelope.kdf !== "argon2id" || envelope.memory_kib !== MEMORY_KIB || envelope.passes !== 3 || envelope.lanes !== 1) {
    throw new Error("unsupported wallet vault parameters");
  }
  const salt = hexToBytes3(envelope.salt, 16, "salt");
  const nonce = hexToBytes3(envelope.nonce, 12, "nonce");
  const ciphertext = hexToBytes3(envelope.ciphertext, null, "ciphertext");
  if (ciphertext.length < 16 || ciphertext.length > MAX_CIPHERTEXT) {
    throw new RangeError("invalid wallet vault ciphertext size");
  }
  const key = await deriveKey(password, salt);
  let plaintext;
  try {
    plaintext = chacha20poly1305(key, nonce, VAULT_AAD).decrypt(ciphertext);
    const payload = JSON.parse(decoder.decode(plaintext));
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      throw new Error("invalid wallet vault payload");
    }
    return payload;
  } finally {
    key.fill(0);
    plaintext?.fill(0);
  }
}

// node_modules/@scure/bip39/node_modules/@noble/hashes/utils.js
function isBytes3(a) {
  return a instanceof Uint8Array || ArrayBuffer.isView(a) && a.constructor.name === "Uint8Array";
}
function abytes3(value, length, title = "") {
  const bytes6 = isBytes3(value);
  const len = value?.length;
  const needsLen = length !== void 0;
  if (!bytes6 || needsLen && len !== length) {
    const prefix3 = title && `"${title}" `;
    const ofLen = needsLen ? ` of length ${length}` : "";
    const got = bytes6 ? `length=${len}` : `type=${typeof value}`;
    throw new Error(prefix3 + "expected Uint8Array" + ofLen + ", got " + got);
  }
  return value;
}
function aexists3(instance, checkFinished = true) {
  if (instance.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (checkFinished && instance.finished)
    throw new Error("Hash#digest() has already been called");
}
function aoutput3(out, instance) {
  abytes3(out, void 0, "digestInto() output");
  const min = instance.outputLen;
  if (out.length < min) {
    throw new Error('"digestInto() output" expected to be of length >=' + min);
  }
}
function clean3(...arrays) {
  for (let i = 0; i < arrays.length; i++) {
    arrays[i].fill(0);
  }
}
function createView3(arr) {
  return new DataView(arr.buffer, arr.byteOffset, arr.byteLength);
}
function rotr2(word, shift) {
  return word << 32 - shift | word >>> shift;
}
function createHasher2(hashCons, info = {}) {
  const hashC = (msg, opts) => hashCons(opts).update(msg).digest();
  const tmp = hashCons(void 0);
  hashC.outputLen = tmp.outputLen;
  hashC.blockLen = tmp.blockLen;
  hashC.create = (opts) => hashCons(opts);
  Object.assign(hashC, info);
  return Object.freeze(hashC);
}
var oidNist2 = (suffix) => ({
  oid: Uint8Array.from([6, 9, 96, 134, 72, 1, 101, 3, 4, 2, suffix])
});

// node_modules/@scure/bip39/node_modules/@noble/hashes/_md.js
function Chi2(a, b, c) {
  return a & b ^ ~a & c;
}
function Maj2(a, b, c) {
  return a & b ^ a & c ^ b & c;
}
var HashMD2 = class {
  blockLen;
  outputLen;
  padOffset;
  isLE;
  // For partial updates less than block size
  buffer;
  view;
  finished = false;
  length = 0;
  pos = 0;
  destroyed = false;
  constructor(blockLen, outputLen, padOffset, isLE3) {
    this.blockLen = blockLen;
    this.outputLen = outputLen;
    this.padOffset = padOffset;
    this.isLE = isLE3;
    this.buffer = new Uint8Array(blockLen);
    this.view = createView3(this.buffer);
  }
  update(data) {
    aexists3(this);
    abytes3(data);
    const { view, buffer, blockLen } = this;
    const len = data.length;
    for (let pos = 0; pos < len; ) {
      const take = Math.min(blockLen - this.pos, len - pos);
      if (take === blockLen) {
        const dataView = createView3(data);
        for (; blockLen <= len - pos; pos += blockLen)
          this.process(dataView, pos);
        continue;
      }
      buffer.set(data.subarray(pos, pos + take), this.pos);
      this.pos += take;
      pos += take;
      if (this.pos === blockLen) {
        this.process(view, 0);
        this.pos = 0;
      }
    }
    this.length += data.length;
    this.roundClean();
    return this;
  }
  digestInto(out) {
    aexists3(this);
    aoutput3(out, this);
    this.finished = true;
    const { buffer, view, blockLen, isLE: isLE3 } = this;
    let { pos } = this;
    buffer[pos++] = 128;
    clean3(this.buffer.subarray(pos));
    if (this.padOffset > blockLen - pos) {
      this.process(view, 0);
      pos = 0;
    }
    for (let i = pos; i < blockLen; i++)
      buffer[i] = 0;
    view.setBigUint64(blockLen - 8, BigInt(this.length * 8), isLE3);
    this.process(view, 0);
    const oview = createView3(out);
    const len = this.outputLen;
    if (len % 4)
      throw new Error("_sha2: outputLen must be aligned to 32bit");
    const outLen = len / 4;
    const state = this.get();
    if (outLen > state.length)
      throw new Error("_sha2: outputLen bigger than state");
    for (let i = 0; i < outLen; i++)
      oview.setUint32(4 * i, state[i], isLE3);
  }
  digest() {
    const { buffer, outputLen } = this;
    this.digestInto(buffer);
    const res = buffer.slice(0, outputLen);
    this.destroy();
    return res;
  }
  _cloneInto(to) {
    to ||= new this.constructor();
    to.set(...this.get());
    const { blockLen, buffer, length, finished, destroyed, pos } = this;
    to.destroyed = destroyed;
    to.finished = finished;
    to.length = length;
    to.pos = pos;
    if (length % blockLen)
      to.buffer.set(buffer);
    return to;
  }
  clone() {
    return this._cloneInto();
  }
};
var SHA256_IV2 = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]);

// node_modules/@scure/bip39/node_modules/@noble/hashes/sha2.js
var SHA256_K = /* @__PURE__ */ Uint32Array.from([
  1116352408,
  1899447441,
  3049323471,
  3921009573,
  961987163,
  1508970993,
  2453635748,
  2870763221,
  3624381080,
  310598401,
  607225278,
  1426881987,
  1925078388,
  2162078206,
  2614888103,
  3248222580,
  3835390401,
  4022224774,
  264347078,
  604807628,
  770255983,
  1249150122,
  1555081692,
  1996064986,
  2554220882,
  2821834349,
  2952996808,
  3210313671,
  3336571891,
  3584528711,
  113926993,
  338241895,
  666307205,
  773529912,
  1294757372,
  1396182291,
  1695183700,
  1986661051,
  2177026350,
  2456956037,
  2730485921,
  2820302411,
  3259730800,
  3345764771,
  3516065817,
  3600352804,
  4094571909,
  275423344,
  430227734,
  506948616,
  659060556,
  883997877,
  958139571,
  1322822218,
  1537002063,
  1747873779,
  1955562222,
  2024104815,
  2227730452,
  2361852424,
  2428436474,
  2756734187,
  3204031479,
  3329325298
]);
var SHA256_W = /* @__PURE__ */ new Uint32Array(64);
var SHA2_32B = class extends HashMD2 {
  constructor(outputLen) {
    super(64, outputLen, 8, false);
  }
  get() {
    const { A, B, C, D, E, F, G: G2, H } = this;
    return [A, B, C, D, E, F, G2, H];
  }
  // prettier-ignore
  set(A, B, C, D, E, F, G2, H) {
    this.A = A | 0;
    this.B = B | 0;
    this.C = C | 0;
    this.D = D | 0;
    this.E = E | 0;
    this.F = F | 0;
    this.G = G2 | 0;
    this.H = H | 0;
  }
  process(view, offset) {
    for (let i = 0; i < 16; i++, offset += 4)
      SHA256_W[i] = view.getUint32(offset, false);
    for (let i = 16; i < 64; i++) {
      const W15 = SHA256_W[i - 15];
      const W2 = SHA256_W[i - 2];
      const s0 = rotr2(W15, 7) ^ rotr2(W15, 18) ^ W15 >>> 3;
      const s1 = rotr2(W2, 17) ^ rotr2(W2, 19) ^ W2 >>> 10;
      SHA256_W[i] = s1 + SHA256_W[i - 7] + s0 + SHA256_W[i - 16] | 0;
    }
    let { A, B, C, D, E, F, G: G2, H } = this;
    for (let i = 0; i < 64; i++) {
      const sigma1 = rotr2(E, 6) ^ rotr2(E, 11) ^ rotr2(E, 25);
      const T1 = H + sigma1 + Chi2(E, F, G2) + SHA256_K[i] + SHA256_W[i] | 0;
      const sigma0 = rotr2(A, 2) ^ rotr2(A, 13) ^ rotr2(A, 22);
      const T2 = sigma0 + Maj2(A, B, C) | 0;
      H = G2;
      G2 = F;
      F = E;
      E = D + T1 | 0;
      D = C;
      C = B;
      B = A;
      A = T1 + T2 | 0;
    }
    A = A + this.A | 0;
    B = B + this.B | 0;
    C = C + this.C | 0;
    D = D + this.D | 0;
    E = E + this.E | 0;
    F = F + this.F | 0;
    G2 = G2 + this.G | 0;
    H = H + this.H | 0;
    this.set(A, B, C, D, E, F, G2, H);
  }
  roundClean() {
    clean3(SHA256_W);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0);
    clean3(this.buffer);
  }
};
var _SHA256 = class extends SHA2_32B {
  // We cannot use array here since array allows indexing by variable
  // which means optimizer/compiler cannot use registers.
  A = SHA256_IV2[0] | 0;
  B = SHA256_IV2[1] | 0;
  C = SHA256_IV2[2] | 0;
  D = SHA256_IV2[3] | 0;
  E = SHA256_IV2[4] | 0;
  F = SHA256_IV2[5] | 0;
  G = SHA256_IV2[6] | 0;
  H = SHA256_IV2[7] | 0;
  constructor() {
    super(32);
  }
};
var sha256 = /* @__PURE__ */ createHasher2(
  () => new _SHA256(),
  /* @__PURE__ */ oidNist2(1)
);

// node_modules/@scure/base/index.js
function isBytes4(a) {
  return a instanceof Uint8Array || ArrayBuffer.isView(a) && a.constructor.name === "Uint8Array";
}
function isArrayOf(isString, arr) {
  if (!Array.isArray(arr))
    return false;
  if (arr.length === 0)
    return true;
  if (isString) {
    return arr.every((item) => typeof item === "string");
  } else {
    return arr.every((item) => Number.isSafeInteger(item));
  }
}
function afn(input) {
  if (typeof input !== "function")
    throw new Error("function expected");
  return true;
}
function astr(label2, input) {
  if (typeof input !== "string")
    throw new Error(`${label2}: string expected`);
  return true;
}
function anumber3(n) {
  if (!Number.isSafeInteger(n))
    throw new Error(`invalid integer: ${n}`);
}
function aArr(input) {
  if (!Array.isArray(input))
    throw new Error("array expected");
}
function astrArr(label2, input) {
  if (!isArrayOf(true, input))
    throw new Error(`${label2}: array of strings expected`);
}
function anumArr(label2, input) {
  if (!isArrayOf(false, input))
    throw new Error(`${label2}: array of numbers expected`);
}
// @__NO_SIDE_EFFECTS__
function chain(...args) {
  const id = (a) => a;
  const wrap = (a, b) => (c) => a(b(c));
  const encode = args.map((x) => x.encode).reduceRight(wrap, id);
  const decode = args.map((x) => x.decode).reduce(wrap, id);
  return { encode, decode };
}
// @__NO_SIDE_EFFECTS__
function alphabet(letters) {
  const lettersA = typeof letters === "string" ? letters.split("") : letters;
  const len = lettersA.length;
  astrArr("alphabet", lettersA);
  const indexes = new Map(lettersA.map((l, i) => [l, i]));
  return {
    encode: (digits) => {
      aArr(digits);
      return digits.map((i) => {
        if (!Number.isSafeInteger(i) || i < 0 || i >= len)
          throw new Error(`alphabet.encode: digit index outside alphabet "${i}". Allowed: ${letters}`);
        return lettersA[i];
      });
    },
    decode: (input) => {
      aArr(input);
      return input.map((letter) => {
        astr("alphabet.decode", letter);
        const i = indexes.get(letter);
        if (i === void 0)
          throw new Error(`Unknown letter: "${letter}". Allowed: ${letters}`);
        return i;
      });
    }
  };
}
// @__NO_SIDE_EFFECTS__
function join2(separator = "") {
  astr("join", separator);
  return {
    encode: (from) => {
      astrArr("join.decode", from);
      return from.join(separator);
    },
    decode: (to) => {
      astr("join.decode", to);
      return to.split(separator);
    }
  };
}
// @__NO_SIDE_EFFECTS__
function padding(bits, chr = "=") {
  anumber3(bits);
  astr("padding", chr);
  return {
    encode(data) {
      astrArr("padding.encode", data);
      while (data.length * bits % 8)
        data.push(chr);
      return data;
    },
    decode(input) {
      astrArr("padding.decode", input);
      let end = input.length;
      if (end * bits % 8)
        throw new Error("padding: invalid, string should have whole number of bytes");
      for (; end > 0 && input[end - 1] === chr; end--) {
        const last = end - 1;
        const byte = last * bits;
        if (byte % 8 === 0)
          throw new Error("padding: invalid, string has too much padding");
      }
      return input.slice(0, end);
    }
  };
}
function convertRadix(data, from, to) {
  if (from < 2)
    throw new Error(`convertRadix: invalid from=${from}, base cannot be less than 2`);
  if (to < 2)
    throw new Error(`convertRadix: invalid to=${to}, base cannot be less than 2`);
  aArr(data);
  if (!data.length)
    return [];
  let pos = 0;
  const res = [];
  const digits = Array.from(data, (d) => {
    anumber3(d);
    if (d < 0 || d >= from)
      throw new Error(`invalid integer: ${d}`);
    return d;
  });
  const dlen = digits.length;
  while (true) {
    let carry = 0;
    let done = true;
    for (let i = pos; i < dlen; i++) {
      const digit = digits[i];
      const fromCarry = from * carry;
      const digitBase = fromCarry + digit;
      if (!Number.isSafeInteger(digitBase) || fromCarry / from !== carry || digitBase - digit !== fromCarry) {
        throw new Error("convertRadix: carry overflow");
      }
      const div = digitBase / to;
      carry = digitBase % to;
      const rounded = Math.floor(div);
      digits[i] = rounded;
      if (!Number.isSafeInteger(rounded) || rounded * to + carry !== digitBase)
        throw new Error("convertRadix: carry overflow");
      if (!done)
        continue;
      else if (!rounded)
        pos = i;
      else
        done = false;
    }
    res.push(carry);
    if (done)
      break;
  }
  for (let i = 0; i < data.length - 1 && data[i] === 0; i++)
    res.push(0);
  return res.reverse();
}
var gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
var radix2carry = /* @__NO_SIDE_EFFECTS__ */ (from, to) => from + (to - gcd(from, to));
var powers = /* @__PURE__ */ (() => {
  let res = [];
  for (let i = 0; i < 40; i++)
    res.push(2 ** i);
  return res;
})();
function convertRadix2(data, from, to, padding2) {
  aArr(data);
  if (from <= 0 || from > 32)
    throw new Error(`convertRadix2: wrong from=${from}`);
  if (to <= 0 || to > 32)
    throw new Error(`convertRadix2: wrong to=${to}`);
  if (/* @__PURE__ */ radix2carry(from, to) > 32) {
    throw new Error(`convertRadix2: carry overflow from=${from} to=${to} carryBits=${/* @__PURE__ */ radix2carry(from, to)}`);
  }
  let carry = 0;
  let pos = 0;
  const max = powers[from];
  const mask = powers[to] - 1;
  const res = [];
  for (const n of data) {
    anumber3(n);
    if (n >= max)
      throw new Error(`convertRadix2: invalid data word=${n} from=${from}`);
    carry = carry << from | n;
    if (pos + from > 32)
      throw new Error(`convertRadix2: carry overflow pos=${pos} from=${from}`);
    pos += from;
    for (; pos >= to; pos -= to)
      res.push((carry >> pos - to & mask) >>> 0);
    const pow = powers[pos];
    if (pow === void 0)
      throw new Error("invalid carry");
    carry &= pow - 1;
  }
  carry = carry << to - pos & mask;
  if (!padding2 && pos >= from)
    throw new Error("Excess padding");
  if (!padding2 && carry > 0)
    throw new Error(`Non-zero padding: ${carry}`);
  if (padding2 && pos > 0)
    res.push(carry >>> 0);
  return res;
}
// @__NO_SIDE_EFFECTS__
function radix(num2) {
  anumber3(num2);
  const _256 = 2 ** 8;
  return {
    encode: (bytes6) => {
      if (!isBytes4(bytes6))
        throw new Error("radix.encode input should be Uint8Array");
      return convertRadix(Array.from(bytes6), _256, num2);
    },
    decode: (digits) => {
      anumArr("radix.decode", digits);
      return Uint8Array.from(convertRadix(digits, num2, _256));
    }
  };
}
// @__NO_SIDE_EFFECTS__
function radix2(bits, revPadding = false) {
  anumber3(bits);
  if (bits <= 0 || bits > 32)
    throw new Error("radix2: bits should be in (0..32]");
  if (/* @__PURE__ */ radix2carry(8, bits) > 32 || /* @__PURE__ */ radix2carry(bits, 8) > 32)
    throw new Error("radix2: carry overflow");
  return {
    encode: (bytes6) => {
      if (!isBytes4(bytes6))
        throw new Error("radix2.encode input should be Uint8Array");
      return convertRadix2(Array.from(bytes6), 8, bits, !revPadding);
    },
    decode: (digits) => {
      anumArr("radix2.decode", digits);
      return Uint8Array.from(convertRadix2(digits, bits, 8, revPadding));
    }
  };
}
function checksum(len, fn) {
  anumber3(len);
  afn(fn);
  return {
    encode(data) {
      if (!isBytes4(data))
        throw new Error("checksum.encode: input should be Uint8Array");
      const sum = fn(data).slice(0, len);
      const res = new Uint8Array(data.length + len);
      res.set(data);
      res.set(sum, data.length);
      return res;
    },
    decode(data) {
      if (!isBytes4(data))
        throw new Error("checksum.decode: input should be Uint8Array");
      const payload = data.slice(0, -len);
      const oldChecksum = data.slice(-len);
      const newChecksum = fn(payload).slice(0, len);
      for (let i = 0; i < len; i++)
        if (newChecksum[i] !== oldChecksum[i])
          throw new Error("Invalid checksum");
      return payload;
    }
  };
}
var utils = {
  alphabet,
  chain,
  checksum,
  convertRadix,
  convertRadix2,
  radix,
  radix2,
  join: join2,
  padding
};

// node_modules/@scure/bip39/index.js
function nfkd(str) {
  if (typeof str !== "string")
    throw new TypeError("invalid mnemonic type: " + typeof str);
  return str.normalize("NFKD");
}
function normalize(str) {
  const norm = nfkd(str);
  const words = norm.split(" ");
  if (![12, 15, 18, 21, 24].includes(words.length))
    throw new Error("Invalid mnemonic");
  return { nfkd: norm, words };
}
function aentropy(ent) {
  abytes3(ent);
  if (![16, 20, 24, 28, 32].includes(ent.length))
    throw new Error("invalid entropy length");
}
var calcChecksum = (entropy) => {
  const bitsLeft = 8 - entropy.length / 4;
  return new Uint8Array([sha256(entropy)[0] >> bitsLeft << bitsLeft]);
};
function getCoder(wordlist2) {
  if (!Array.isArray(wordlist2) || wordlist2.length !== 2048 || typeof wordlist2[0] !== "string")
    throw new Error("Wordlist: expected array of 2048 strings");
  wordlist2.forEach((i) => {
    if (typeof i !== "string")
      throw new Error("wordlist: non-string element: " + i);
  });
  return utils.chain(utils.checksum(1, calcChecksum), utils.radix2(11, true), utils.alphabet(wordlist2));
}
function mnemonicToEntropy(mnemonic, wordlist2) {
  const { words } = normalize(mnemonic);
  const entropy = getCoder(wordlist2).decode(words);
  aentropy(entropy);
  return entropy;
}
function validateMnemonic(mnemonic, wordlist2) {
  try {
    mnemonicToEntropy(mnemonic, wordlist2);
  } catch (e) {
    return false;
  }
  return true;
}

// node_modules/@scure/bip39/wordlists/english.js
var wordlist = `abandon
ability
able
about
above
absent
absorb
abstract
absurd
abuse
access
accident
account
accuse
achieve
acid
acoustic
acquire
across
act
action
actor
actress
actual
adapt
add
addict
address
adjust
admit
adult
advance
advice
aerobic
affair
afford
afraid
again
age
agent
agree
ahead
aim
air
airport
aisle
alarm
album
alcohol
alert
alien
all
alley
allow
almost
alone
alpha
already
also
alter
always
amateur
amazing
among
amount
amused
analyst
anchor
ancient
anger
angle
angry
animal
ankle
announce
annual
another
answer
antenna
antique
anxiety
any
apart
apology
appear
apple
approve
april
arch
arctic
area
arena
argue
arm
armed
armor
army
around
arrange
arrest
arrive
arrow
art
artefact
artist
artwork
ask
aspect
assault
asset
assist
assume
asthma
athlete
atom
attack
attend
attitude
attract
auction
audit
august
aunt
author
auto
autumn
average
avocado
avoid
awake
aware
away
awesome
awful
awkward
axis
baby
bachelor
bacon
badge
bag
balance
balcony
ball
bamboo
banana
banner
bar
barely
bargain
barrel
base
basic
basket
battle
beach
bean
beauty
because
become
beef
before
begin
behave
behind
believe
below
belt
bench
benefit
best
betray
better
between
beyond
bicycle
bid
bike
bind
biology
bird
birth
bitter
black
blade
blame
blanket
blast
bleak
bless
blind
blood
blossom
blouse
blue
blur
blush
board
boat
body
boil
bomb
bone
bonus
book
boost
border
boring
borrow
boss
bottom
bounce
box
boy
bracket
brain
brand
brass
brave
bread
breeze
brick
bridge
brief
bright
bring
brisk
broccoli
broken
bronze
broom
brother
brown
brush
bubble
buddy
budget
buffalo
build
bulb
bulk
bullet
bundle
bunker
burden
burger
burst
bus
business
busy
butter
buyer
buzz
cabbage
cabin
cable
cactus
cage
cake
call
calm
camera
camp
can
canal
cancel
candy
cannon
canoe
canvas
canyon
capable
capital
captain
car
carbon
card
cargo
carpet
carry
cart
case
cash
casino
castle
casual
cat
catalog
catch
category
cattle
caught
cause
caution
cave
ceiling
celery
cement
census
century
cereal
certain
chair
chalk
champion
change
chaos
chapter
charge
chase
chat
cheap
check
cheese
chef
cherry
chest
chicken
chief
child
chimney
choice
choose
chronic
chuckle
chunk
churn
cigar
cinnamon
circle
citizen
city
civil
claim
clap
clarify
claw
clay
clean
clerk
clever
click
client
cliff
climb
clinic
clip
clock
clog
close
cloth
cloud
clown
club
clump
cluster
clutch
coach
coast
coconut
code
coffee
coil
coin
collect
color
column
combine
come
comfort
comic
common
company
concert
conduct
confirm
congress
connect
consider
control
convince
cook
cool
copper
copy
coral
core
corn
correct
cost
cotton
couch
country
couple
course
cousin
cover
coyote
crack
cradle
craft
cram
crane
crash
crater
crawl
crazy
cream
credit
creek
crew
cricket
crime
crisp
critic
crop
cross
crouch
crowd
crucial
cruel
cruise
crumble
crunch
crush
cry
crystal
cube
culture
cup
cupboard
curious
current
curtain
curve
cushion
custom
cute
cycle
dad
damage
damp
dance
danger
daring
dash
daughter
dawn
day
deal
debate
debris
decade
december
decide
decline
decorate
decrease
deer
defense
define
defy
degree
delay
deliver
demand
demise
denial
dentist
deny
depart
depend
deposit
depth
deputy
derive
describe
desert
design
desk
despair
destroy
detail
detect
develop
device
devote
diagram
dial
diamond
diary
dice
diesel
diet
differ
digital
dignity
dilemma
dinner
dinosaur
direct
dirt
disagree
discover
disease
dish
dismiss
disorder
display
distance
divert
divide
divorce
dizzy
doctor
document
dog
doll
dolphin
domain
donate
donkey
donor
door
dose
double
dove
draft
dragon
drama
drastic
draw
dream
dress
drift
drill
drink
drip
drive
drop
drum
dry
duck
dumb
dune
during
dust
dutch
duty
dwarf
dynamic
eager
eagle
early
earn
earth
easily
east
easy
echo
ecology
economy
edge
edit
educate
effort
egg
eight
either
elbow
elder
electric
elegant
element
elephant
elevator
elite
else
embark
embody
embrace
emerge
emotion
employ
empower
empty
enable
enact
end
endless
endorse
enemy
energy
enforce
engage
engine
enhance
enjoy
enlist
enough
enrich
enroll
ensure
enter
entire
entry
envelope
episode
equal
equip
era
erase
erode
erosion
error
erupt
escape
essay
essence
estate
eternal
ethics
evidence
evil
evoke
evolve
exact
example
excess
exchange
excite
exclude
excuse
execute
exercise
exhaust
exhibit
exile
exist
exit
exotic
expand
expect
expire
explain
expose
express
extend
extra
eye
eyebrow
fabric
face
faculty
fade
faint
faith
fall
false
fame
family
famous
fan
fancy
fantasy
farm
fashion
fat
fatal
father
fatigue
fault
favorite
feature
february
federal
fee
feed
feel
female
fence
festival
fetch
fever
few
fiber
fiction
field
figure
file
film
filter
final
find
fine
finger
finish
fire
firm
first
fiscal
fish
fit
fitness
fix
flag
flame
flash
flat
flavor
flee
flight
flip
float
flock
floor
flower
fluid
flush
fly
foam
focus
fog
foil
fold
follow
food
foot
force
forest
forget
fork
fortune
forum
forward
fossil
foster
found
fox
fragile
frame
frequent
fresh
friend
fringe
frog
front
frost
frown
frozen
fruit
fuel
fun
funny
furnace
fury
future
gadget
gain
galaxy
gallery
game
gap
garage
garbage
garden
garlic
garment
gas
gasp
gate
gather
gauge
gaze
general
genius
genre
gentle
genuine
gesture
ghost
giant
gift
giggle
ginger
giraffe
girl
give
glad
glance
glare
glass
glide
glimpse
globe
gloom
glory
glove
glow
glue
goat
goddess
gold
good
goose
gorilla
gospel
gossip
govern
gown
grab
grace
grain
grant
grape
grass
gravity
great
green
grid
grief
grit
grocery
group
grow
grunt
guard
guess
guide
guilt
guitar
gun
gym
habit
hair
half
hammer
hamster
hand
happy
harbor
hard
harsh
harvest
hat
have
hawk
hazard
head
health
heart
heavy
hedgehog
height
hello
helmet
help
hen
hero
hidden
high
hill
hint
hip
hire
history
hobby
hockey
hold
hole
holiday
hollow
home
honey
hood
hope
horn
horror
horse
hospital
host
hotel
hour
hover
hub
huge
human
humble
humor
hundred
hungry
hunt
hurdle
hurry
hurt
husband
hybrid
ice
icon
idea
identify
idle
ignore
ill
illegal
illness
image
imitate
immense
immune
impact
impose
improve
impulse
inch
include
income
increase
index
indicate
indoor
industry
infant
inflict
inform
inhale
inherit
initial
inject
injury
inmate
inner
innocent
input
inquiry
insane
insect
inside
inspire
install
intact
interest
into
invest
invite
involve
iron
island
isolate
issue
item
ivory
jacket
jaguar
jar
jazz
jealous
jeans
jelly
jewel
job
join
joke
journey
joy
judge
juice
jump
jungle
junior
junk
just
kangaroo
keen
keep
ketchup
key
kick
kid
kidney
kind
kingdom
kiss
kit
kitchen
kite
kitten
kiwi
knee
knife
knock
know
lab
label
labor
ladder
lady
lake
lamp
language
laptop
large
later
latin
laugh
laundry
lava
law
lawn
lawsuit
layer
lazy
leader
leaf
learn
leave
lecture
left
leg
legal
legend
leisure
lemon
lend
length
lens
leopard
lesson
letter
level
liar
liberty
library
license
life
lift
light
like
limb
limit
link
lion
liquid
list
little
live
lizard
load
loan
lobster
local
lock
logic
lonely
long
loop
lottery
loud
lounge
love
loyal
lucky
luggage
lumber
lunar
lunch
luxury
lyrics
machine
mad
magic
magnet
maid
mail
main
major
make
mammal
man
manage
mandate
mango
mansion
manual
maple
marble
march
margin
marine
market
marriage
mask
mass
master
match
material
math
matrix
matter
maximum
maze
meadow
mean
measure
meat
mechanic
medal
media
melody
melt
member
memory
mention
menu
mercy
merge
merit
merry
mesh
message
metal
method
middle
midnight
milk
million
mimic
mind
minimum
minor
minute
miracle
mirror
misery
miss
mistake
mix
mixed
mixture
mobile
model
modify
mom
moment
monitor
monkey
monster
month
moon
moral
more
morning
mosquito
mother
motion
motor
mountain
mouse
move
movie
much
muffin
mule
multiply
muscle
museum
mushroom
music
must
mutual
myself
mystery
myth
naive
name
napkin
narrow
nasty
nation
nature
near
neck
need
negative
neglect
neither
nephew
nerve
nest
net
network
neutral
never
news
next
nice
night
noble
noise
nominee
noodle
normal
north
nose
notable
note
nothing
notice
novel
now
nuclear
number
nurse
nut
oak
obey
object
oblige
obscure
observe
obtain
obvious
occur
ocean
october
odor
off
offer
office
often
oil
okay
old
olive
olympic
omit
once
one
onion
online
only
open
opera
opinion
oppose
option
orange
orbit
orchard
order
ordinary
organ
orient
original
orphan
ostrich
other
outdoor
outer
output
outside
oval
oven
over
own
owner
oxygen
oyster
ozone
pact
paddle
page
pair
palace
palm
panda
panel
panic
panther
paper
parade
parent
park
parrot
party
pass
patch
path
patient
patrol
pattern
pause
pave
payment
peace
peanut
pear
peasant
pelican
pen
penalty
pencil
people
pepper
perfect
permit
person
pet
phone
photo
phrase
physical
piano
picnic
picture
piece
pig
pigeon
pill
pilot
pink
pioneer
pipe
pistol
pitch
pizza
place
planet
plastic
plate
play
please
pledge
pluck
plug
plunge
poem
poet
point
polar
pole
police
pond
pony
pool
popular
portion
position
possible
post
potato
pottery
poverty
powder
power
practice
praise
predict
prefer
prepare
present
pretty
prevent
price
pride
primary
print
priority
prison
private
prize
problem
process
produce
profit
program
project
promote
proof
property
prosper
protect
proud
provide
public
pudding
pull
pulp
pulse
pumpkin
punch
pupil
puppy
purchase
purity
purpose
purse
push
put
puzzle
pyramid
quality
quantum
quarter
question
quick
quit
quiz
quote
rabbit
raccoon
race
rack
radar
radio
rail
rain
raise
rally
ramp
ranch
random
range
rapid
rare
rate
rather
raven
raw
razor
ready
real
reason
rebel
rebuild
recall
receive
recipe
record
recycle
reduce
reflect
reform
refuse
region
regret
regular
reject
relax
release
relief
rely
remain
remember
remind
remove
render
renew
rent
reopen
repair
repeat
replace
report
require
rescue
resemble
resist
resource
response
result
retire
retreat
return
reunion
reveal
review
reward
rhythm
rib
ribbon
rice
rich
ride
ridge
rifle
right
rigid
ring
riot
ripple
risk
ritual
rival
river
road
roast
robot
robust
rocket
romance
roof
rookie
room
rose
rotate
rough
round
route
royal
rubber
rude
rug
rule
run
runway
rural
sad
saddle
sadness
safe
sail
salad
salmon
salon
salt
salute
same
sample
sand
satisfy
satoshi
sauce
sausage
save
say
scale
scan
scare
scatter
scene
scheme
school
science
scissors
scorpion
scout
scrap
screen
script
scrub
sea
search
season
seat
second
secret
section
security
seed
seek
segment
select
sell
seminar
senior
sense
sentence
series
service
session
settle
setup
seven
shadow
shaft
shallow
share
shed
shell
sheriff
shield
shift
shine
ship
shiver
shock
shoe
shoot
shop
short
shoulder
shove
shrimp
shrug
shuffle
shy
sibling
sick
side
siege
sight
sign
silent
silk
silly
silver
similar
simple
since
sing
siren
sister
situate
six
size
skate
sketch
ski
skill
skin
skirt
skull
slab
slam
sleep
slender
slice
slide
slight
slim
slogan
slot
slow
slush
small
smart
smile
smoke
smooth
snack
snake
snap
sniff
snow
soap
soccer
social
sock
soda
soft
solar
soldier
solid
solution
solve
someone
song
soon
sorry
sort
soul
sound
soup
source
south
space
spare
spatial
spawn
speak
special
speed
spell
spend
sphere
spice
spider
spike
spin
spirit
split
spoil
sponsor
spoon
sport
spot
spray
spread
spring
spy
square
squeeze
squirrel
stable
stadium
staff
stage
stairs
stamp
stand
start
state
stay
steak
steel
stem
step
stereo
stick
still
sting
stock
stomach
stone
stool
story
stove
strategy
street
strike
strong
struggle
student
stuff
stumble
style
subject
submit
subway
success
such
sudden
suffer
sugar
suggest
suit
summer
sun
sunny
sunset
super
supply
supreme
sure
surface
surge
surprise
surround
survey
suspect
sustain
swallow
swamp
swap
swarm
swear
sweet
swift
swim
swing
switch
sword
symbol
symptom
syrup
system
table
tackle
tag
tail
talent
talk
tank
tape
target
task
taste
tattoo
taxi
teach
team
tell
ten
tenant
tennis
tent
term
test
text
thank
that
theme
then
theory
there
they
thing
this
thought
three
thrive
throw
thumb
thunder
ticket
tide
tiger
tilt
timber
time
tiny
tip
tired
tissue
title
toast
tobacco
today
toddler
toe
together
toilet
token
tomato
tomorrow
tone
tongue
tonight
tool
tooth
top
topic
topple
torch
tornado
tortoise
toss
total
tourist
toward
tower
town
toy
track
trade
traffic
tragic
train
transfer
trap
trash
travel
tray
treat
tree
trend
trial
tribe
trick
trigger
trim
trip
trophy
trouble
truck
true
truly
trumpet
trust
truth
try
tube
tuition
tumble
tuna
tunnel
turkey
turn
turtle
twelve
twenty
twice
twin
twist
two
type
typical
ugly
umbrella
unable
unaware
uncle
uncover
under
undo
unfair
unfold
unhappy
uniform
unique
unit
universe
unknown
unlock
until
unusual
unveil
update
upgrade
uphold
upon
upper
upset
urban
urge
usage
use
used
useful
useless
usual
utility
vacant
vacuum
vague
valid
valley
valve
van
vanish
vapor
various
vast
vault
vehicle
velvet
vendor
venture
venue
verb
verify
version
very
vessel
veteran
viable
vibrant
vicious
victory
video
view
village
vintage
violin
virtual
virus
visa
visit
visual
vital
vivid
vocal
voice
void
volcano
volume
vote
voyage
wage
wagon
wait
walk
wall
walnut
want
warfare
warm
warrior
wash
wasp
waste
water
wave
way
wealth
weapon
wear
weasel
weather
web
wedding
weekend
weird
welcome
west
wet
whale
what
wheat
wheel
when
where
whip
whisper
wide
width
wife
wild
will
win
window
wine
wing
wink
winner
winter
wire
wisdom
wise
wish
witness
wolf
woman
wonder
wood
wool
word
work
world
worry
worth
wrap
wreck
wrestle
wrist
write
wrong
yard
year
yellow
you
young
youth
zebra
zero
zone
zoo`.split("\n");

// node_modules/@noble/hashes/hmac.js
var _HMAC = class {
  oHash;
  iHash;
  blockLen;
  outputLen;
  canXOF = false;
  finished = false;
  destroyed = false;
  constructor(hash3, key) {
    ahash(hash3);
    abytes(key, void 0, "key");
    this.iHash = hash3.create();
    if (typeof this.iHash.update !== "function")
      throw new Error("Expected instance of class which extends utils.Hash");
    this.blockLen = this.iHash.blockLen;
    this.outputLen = this.iHash.outputLen;
    const blockLen = this.blockLen;
    const pad = new Uint8Array(blockLen);
    pad.set(key.length > blockLen ? hash3.create().update(key).digest() : key);
    for (let i = 0; i < pad.length; i++)
      pad[i] ^= 54;
    this.iHash.update(pad);
    this.oHash = hash3.create();
    for (let i = 0; i < pad.length; i++)
      pad[i] ^= 54 ^ 92;
    this.oHash.update(pad);
    clean(pad);
  }
  update(buf) {
    aexists(this);
    this.iHash.update(buf);
    return this;
  }
  digestInto(out) {
    aexists(this);
    aoutput(out, this);
    this.finished = true;
    const buf = out.subarray(0, this.outputLen);
    this.iHash.digestInto(buf);
    this.oHash.update(buf);
    this.oHash.digestInto(buf);
    this.destroy();
  }
  digest() {
    const out = new Uint8Array(this.oHash.outputLen);
    this.digestInto(out);
    return out;
  }
  _cloneInto(to) {
    to ||= Object.create(Object.getPrototypeOf(this), {});
    const { oHash, iHash, finished, destroyed, blockLen, outputLen } = this;
    to = to;
    to.finished = finished;
    to.destroyed = destroyed;
    to.blockLen = blockLen;
    to.outputLen = outputLen;
    to.oHash = oHash._cloneInto(to.oHash);
    to.iHash = iHash._cloneInto(to.iHash);
    return to;
  }
  clone() {
    return this._cloneInto();
  }
  destroy() {
    this.destroyed = true;
    this.oHash.destroy();
    this.iHash.destroy();
  }
};
var hmac = /* @__PURE__ */ (() => {
  const hmac_ = ((hash3, key, message2) => new _HMAC(hash3, key).update(message2).digest());
  hmac_.create = (hash3, key) => new _HMAC(hash3, key);
  return hmac_;
})();

// node_modules/@noble/hashes/pbkdf2.js
function pbkdf2Init(hash3, _password, _salt, _opts) {
  ahash(hash3);
  const opts = checkOpts({ dkLen: 32, asyncTick: 10 }, _opts);
  const { c, dkLen, asyncTick } = opts;
  anumber(c, "c");
  anumber(dkLen, "dkLen");
  anumber(asyncTick, "asyncTick");
  if (c < 1)
    throw new Error("iterations (c) must be >= 1");
  if (dkLen < 1)
    throw new Error('"dkLen" must be >= 1');
  if (dkLen > (2 ** 32 - 1) * hash3.outputLen)
    throw new Error("derived key too long");
  const password = kdfInputToBytes(_password, "password");
  const salt = kdfInputToBytes(_salt, "salt");
  const DK = new Uint8Array(dkLen);
  const PRF = hmac.create(hash3, password);
  const PRFSalt = PRF._cloneInto().update(salt);
  return { c, dkLen, asyncTick, DK, PRF, PRFSalt };
}
function pbkdf2Output(PRF, PRFSalt, DK, prfW, u) {
  PRF.destroy();
  PRFSalt.destroy();
  if (prfW)
    prfW.destroy();
  clean(u);
  return DK;
}
async function pbkdf2Async(hash3, password, salt, opts) {
  const { c, dkLen, asyncTick, DK, PRF, PRFSalt } = pbkdf2Init(hash3, password, salt, opts);
  let prfW;
  const arr = new Uint8Array(4);
  const view = createView(arr);
  const u = new Uint8Array(PRF.outputLen);
  for (let ti = 1, pos = 0; pos < dkLen; ti++, pos += PRF.outputLen) {
    const Ti = DK.subarray(pos, pos + PRF.outputLen);
    view.setInt32(0, ti, false);
    (prfW = PRFSalt._cloneInto(prfW)).update(arr).digestInto(u);
    Ti.set(u.subarray(0, Ti.length));
    await asyncLoop(c - 1, asyncTick, () => {
      PRF._cloneInto(prfW).update(u).digestInto(u);
      for (let i = 0; i < Ti.length; i++)
        Ti[i] ^= u[i];
    });
  }
  return pbkdf2Output(PRF, PRFSalt, DK, prfW, u);
}

// node_modules/@noble/hashes/sha2.js
var SHA256_K2 = /* @__PURE__ */ Uint32Array.from([
  1116352408,
  1899447441,
  3049323471,
  3921009573,
  961987163,
  1508970993,
  2453635748,
  2870763221,
  3624381080,
  310598401,
  607225278,
  1426881987,
  1925078388,
  2162078206,
  2614888103,
  3248222580,
  3835390401,
  4022224774,
  264347078,
  604807628,
  770255983,
  1249150122,
  1555081692,
  1996064986,
  2554220882,
  2821834349,
  2952996808,
  3210313671,
  3336571891,
  3584528711,
  113926993,
  338241895,
  666307205,
  773529912,
  1294757372,
  1396182291,
  1695183700,
  1986661051,
  2177026350,
  2456956037,
  2730485921,
  2820302411,
  3259730800,
  3345764771,
  3516065817,
  3600352804,
  4094571909,
  275423344,
  430227734,
  506948616,
  659060556,
  883997877,
  958139571,
  1322822218,
  1537002063,
  1747873779,
  1955562222,
  2024104815,
  2227730452,
  2361852424,
  2428436474,
  2756734187,
  3204031479,
  3329325298
]);
var SHA256_W2 = /* @__PURE__ */ new Uint32Array(64);
var SHA2_32B2 = class extends HashMD {
  constructor(outputLen) {
    super(64, outputLen, 8, false);
  }
  get() {
    const { A, B, C, D, E, F, G: G2, H } = this;
    return [A, B, C, D, E, F, G2, H];
  }
  // prettier-ignore
  set(A, B, C, D, E, F, G2, H) {
    this.A = A | 0;
    this.B = B | 0;
    this.C = C | 0;
    this.D = D | 0;
    this.E = E | 0;
    this.F = F | 0;
    this.G = G2 | 0;
    this.H = H | 0;
  }
  process(view, offset) {
    for (let i = 0; i < 16; i++, offset += 4)
      SHA256_W2[i] = view.getUint32(offset, false);
    for (let i = 16; i < 64; i++) {
      const W15 = SHA256_W2[i - 15];
      const W2 = SHA256_W2[i - 2];
      const s0 = rotr(W15, 7) ^ rotr(W15, 18) ^ W15 >>> 3;
      const s1 = rotr(W2, 17) ^ rotr(W2, 19) ^ W2 >>> 10;
      SHA256_W2[i] = s1 + SHA256_W2[i - 7] + s0 + SHA256_W2[i - 16] | 0;
    }
    let { A, B, C, D, E, F, G: G2, H } = this;
    for (let i = 0; i < 64; i++) {
      const sigma1 = rotr(E, 6) ^ rotr(E, 11) ^ rotr(E, 25);
      const T1 = H + sigma1 + Chi(E, F, G2) + SHA256_K2[i] + SHA256_W2[i] | 0;
      const sigma0 = rotr(A, 2) ^ rotr(A, 13) ^ rotr(A, 22);
      const T2 = sigma0 + Maj(A, B, C) | 0;
      H = G2;
      G2 = F;
      F = E;
      E = D + T1 | 0;
      D = C;
      C = B;
      B = A;
      A = T1 + T2 | 0;
    }
    A = A + this.A | 0;
    B = B + this.B | 0;
    C = C + this.C | 0;
    D = D + this.D | 0;
    E = E + this.E | 0;
    F = F + this.F | 0;
    G2 = G2 + this.G | 0;
    H = H + this.H | 0;
    this.set(A, B, C, D, E, F, G2, H);
  }
  roundClean() {
    clean(SHA256_W2);
  }
  destroy() {
    this.destroyed = true;
    this.set(0, 0, 0, 0, 0, 0, 0, 0);
    clean(this.buffer);
  }
};
var _SHA2562 = class extends SHA2_32B2 {
  // We cannot use array here since array allows indexing by variable
  // which means optimizer/compiler cannot use registers.
  A = SHA256_IV[0] | 0;
  B = SHA256_IV[1] | 0;
  C = SHA256_IV[2] | 0;
  D = SHA256_IV[3] | 0;
  E = SHA256_IV[4] | 0;
  F = SHA256_IV[5] | 0;
  G = SHA256_IV[6] | 0;
  H = SHA256_IV[7] | 0;
  constructor() {
    super(32);
  }
};
var K512 = /* @__PURE__ */ (() => split([
  "0x428a2f98d728ae22",
  "0x7137449123ef65cd",
  "0xb5c0fbcfec4d3b2f",
  "0xe9b5dba58189dbbc",
  "0x3956c25bf348b538",
  "0x59f111f1b605d019",
  "0x923f82a4af194f9b",
  "0xab1c5ed5da6d8118",
  "0xd807aa98a3030242",
  "0x12835b0145706fbe",
  "0x243185be4ee4b28c",
  "0x550c7dc3d5ffb4e2",
  "0x72be5d74f27b896f",
  "0x80deb1fe3b1696b1",
  "0x9bdc06a725c71235",
  "0xc19bf174cf692694",
  "0xe49b69c19ef14ad2",
  "0xefbe4786384f25e3",
  "0x0fc19dc68b8cd5b5",
  "0x240ca1cc77ac9c65",
  "0x2de92c6f592b0275",
  "0x4a7484aa6ea6e483",
  "0x5cb0a9dcbd41fbd4",
  "0x76f988da831153b5",
  "0x983e5152ee66dfab",
  "0xa831c66d2db43210",
  "0xb00327c898fb213f",
  "0xbf597fc7beef0ee4",
  "0xc6e00bf33da88fc2",
  "0xd5a79147930aa725",
  "0x06ca6351e003826f",
  "0x142929670a0e6e70",
  "0x27b70a8546d22ffc",
  "0x2e1b21385c26c926",
  "0x4d2c6dfc5ac42aed",
  "0x53380d139d95b3df",
  "0x650a73548baf63de",
  "0x766a0abb3c77b2a8",
  "0x81c2c92e47edaee6",
  "0x92722c851482353b",
  "0xa2bfe8a14cf10364",
  "0xa81a664bbc423001",
  "0xc24b8b70d0f89791",
  "0xc76c51a30654be30",
  "0xd192e819d6ef5218",
  "0xd69906245565a910",
  "0xf40e35855771202a",
  "0x106aa07032bbd1b8",
  "0x19a4c116b8d2d0c8",
  "0x1e376c085141ab53",
  "0x2748774cdf8eeb99",
  "0x34b0bcb5e19b48a8",
  "0x391c0cb3c5c95a63",
  "0x4ed8aa4ae3418acb",
  "0x5b9cca4f7763e373",
  "0x682e6ff3d6b2b8a3",
  "0x748f82ee5defb2fc",
  "0x78a5636f43172f60",
  "0x84c87814a1f0ab72",
  "0x8cc702081a6439ec",
  "0x90befffa23631e28",
  "0xa4506cebde82bde9",
  "0xbef9a3f7b2c67915",
  "0xc67178f2e372532b",
  "0xca273eceea26619c",
  "0xd186b8c721c0c207",
  "0xeada7dd6cde0eb1e",
  "0xf57d4f7fee6ed178",
  "0x06f067aa72176fba",
  "0x0a637dc5a2c898a6",
  "0x113f9804bef90dae",
  "0x1b710b35131c471b",
  "0x28db77f523047d84",
  "0x32caab7b40c72493",
  "0x3c9ebe0a15c9bebc",
  "0x431d67c49c100d4c",
  "0x4cc5d4becb3e42b6",
  "0x597f299cfc657e2a",
  "0x5fcb6fab3ad6faec",
  "0x6c44198c4a475817"
].map((n) => BigInt(n))))();
var SHA512_Kh = /* @__PURE__ */ (() => K512[0])();
var SHA512_Kl = /* @__PURE__ */ (() => K512[1])();
var SHA512_W_H = /* @__PURE__ */ new Uint32Array(80);
var SHA512_W_L = /* @__PURE__ */ new Uint32Array(80);
var SHA2_64B = class extends HashMD {
  constructor(outputLen) {
    super(128, outputLen, 16, false);
  }
  // prettier-ignore
  get() {
    const { Ah, Al, Bh, Bl, Ch, Cl, Dh, Dl, Eh, El, Fh, Fl, Gh, Gl, Hh, Hl } = this;
    return [Ah, Al, Bh, Bl, Ch, Cl, Dh, Dl, Eh, El, Fh, Fl, Gh, Gl, Hh, Hl];
  }
  // prettier-ignore
  set(Ah, Al, Bh, Bl, Ch, Cl, Dh, Dl, Eh, El, Fh, Fl, Gh, Gl, Hh, Hl) {
    this.Ah = Ah | 0;
    this.Al = Al | 0;
    this.Bh = Bh | 0;
    this.Bl = Bl | 0;
    this.Ch = Ch | 0;
    this.Cl = Cl | 0;
    this.Dh = Dh | 0;
    this.Dl = Dl | 0;
    this.Eh = Eh | 0;
    this.El = El | 0;
    this.Fh = Fh | 0;
    this.Fl = Fl | 0;
    this.Gh = Gh | 0;
    this.Gl = Gl | 0;
    this.Hh = Hh | 0;
    this.Hl = Hl | 0;
  }
  process(view, offset) {
    for (let i = 0; i < 16; i++, offset += 4) {
      SHA512_W_H[i] = view.getUint32(offset);
      SHA512_W_L[i] = view.getUint32(offset += 4);
    }
    for (let i = 16; i < 80; i++) {
      const W15h = SHA512_W_H[i - 15] | 0;
      const W15l = SHA512_W_L[i - 15] | 0;
      const s0h = rotrSH(W15h, W15l, 1) ^ rotrSH(W15h, W15l, 8) ^ shrSH(W15h, W15l, 7);
      const s0l = rotrSL(W15h, W15l, 1) ^ rotrSL(W15h, W15l, 8) ^ shrSL(W15h, W15l, 7);
      const W2h = SHA512_W_H[i - 2] | 0;
      const W2l = SHA512_W_L[i - 2] | 0;
      const s1h = rotrSH(W2h, W2l, 19) ^ rotrBH(W2h, W2l, 61) ^ shrSH(W2h, W2l, 6);
      const s1l = rotrSL(W2h, W2l, 19) ^ rotrBL(W2h, W2l, 61) ^ shrSL(W2h, W2l, 6);
      const SUMl = add4L(s0l, s1l, SHA512_W_L[i - 7], SHA512_W_L[i - 16]);
      const SUMh = add4H(SUMl, s0h, s1h, SHA512_W_H[i - 7], SHA512_W_H[i - 16]);
      SHA512_W_H[i] = SUMh | 0;
      SHA512_W_L[i] = SUMl | 0;
    }
    let { Ah, Al, Bh, Bl, Ch, Cl, Dh, Dl, Eh, El, Fh, Fl, Gh, Gl, Hh, Hl } = this;
    for (let i = 0; i < 80; i++) {
      const sigma1h = rotrSH(Eh, El, 14) ^ rotrSH(Eh, El, 18) ^ rotrBH(Eh, El, 41);
      const sigma1l = rotrSL(Eh, El, 14) ^ rotrSL(Eh, El, 18) ^ rotrBL(Eh, El, 41);
      const CHIh = Eh & Fh ^ ~Eh & Gh;
      const CHIl = El & Fl ^ ~El & Gl;
      const T1ll = add5L(Hl, sigma1l, CHIl, SHA512_Kl[i], SHA512_W_L[i]);
      const T1h = add5H(T1ll, Hh, sigma1h, CHIh, SHA512_Kh[i], SHA512_W_H[i]);
      const T1l = T1ll | 0;
      const sigma0h = rotrSH(Ah, Al, 28) ^ rotrBH(Ah, Al, 34) ^ rotrBH(Ah, Al, 39);
      const sigma0l = rotrSL(Ah, Al, 28) ^ rotrBL(Ah, Al, 34) ^ rotrBL(Ah, Al, 39);
      const MAJh = Ah & Bh ^ Ah & Ch ^ Bh & Ch;
      const MAJl = Al & Bl ^ Al & Cl ^ Bl & Cl;
      Hh = Gh | 0;
      Hl = Gl | 0;
      Gh = Fh | 0;
      Gl = Fl | 0;
      Fh = Eh | 0;
      Fl = El | 0;
      ({ h: Eh, l: El } = add(Dh | 0, Dl | 0, T1h | 0, T1l | 0));
      Dh = Ch | 0;
      Dl = Cl | 0;
      Ch = Bh | 0;
      Cl = Bl | 0;
      Bh = Ah | 0;
      Bl = Al | 0;
      const All = add3L(T1l, sigma0l, MAJl);
      Ah = add3H(All, T1h, sigma0h, MAJh);
      Al = All | 0;
    }
    ({ h: Ah, l: Al } = add(this.Ah | 0, this.Al | 0, Ah | 0, Al | 0));
    ({ h: Bh, l: Bl } = add(this.Bh | 0, this.Bl | 0, Bh | 0, Bl | 0));
    ({ h: Ch, l: Cl } = add(this.Ch | 0, this.Cl | 0, Ch | 0, Cl | 0));
    ({ h: Dh, l: Dl } = add(this.Dh | 0, this.Dl | 0, Dh | 0, Dl | 0));
    ({ h: Eh, l: El } = add(this.Eh | 0, this.El | 0, Eh | 0, El | 0));
    ({ h: Fh, l: Fl } = add(this.Fh | 0, this.Fl | 0, Fh | 0, Fl | 0));
    ({ h: Gh, l: Gl } = add(this.Gh | 0, this.Gl | 0, Gh | 0, Gl | 0));
    ({ h: Hh, l: Hl } = add(this.Hh | 0, this.Hl | 0, Hh | 0, Hl | 0));
    this.set(Ah, Al, Bh, Bl, Ch, Cl, Dh, Dl, Eh, El, Fh, Fl, Gh, Gl, Hh, Hl);
  }
  roundClean() {
    clean(SHA512_W_H, SHA512_W_L);
  }
  destroy() {
    this.destroyed = true;
    clean(this.buffer);
    this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
};
var _SHA512 = class extends SHA2_64B {
  Ah = SHA512_IV[0] | 0;
  Al = SHA512_IV[1] | 0;
  Bh = SHA512_IV[2] | 0;
  Bl = SHA512_IV[3] | 0;
  Ch = SHA512_IV[4] | 0;
  Cl = SHA512_IV[5] | 0;
  Dh = SHA512_IV[6] | 0;
  Dl = SHA512_IV[7] | 0;
  Eh = SHA512_IV[8] | 0;
  El = SHA512_IV[9] | 0;
  Fh = SHA512_IV[10] | 0;
  Fl = SHA512_IV[11] | 0;
  Gh = SHA512_IV[12] | 0;
  Gl = SHA512_IV[13] | 0;
  Hh = SHA512_IV[14] | 0;
  Hl = SHA512_IV[15] | 0;
  constructor() {
    super(64);
  }
};
var sha2562 = /* @__PURE__ */ createHasher(
  () => new _SHA2562(),
  /* @__PURE__ */ oidNist(1)
);
var sha5122 = /* @__PURE__ */ createHasher(
  () => new _SHA512(),
  /* @__PURE__ */ oidNist(3)
);

// src/zk-wallet.js
var utf82 = new TextEncoder();
var label = (name) => utf82.encode("NeuraiZK/v2/" + name);
var NZK_DERIVATION = "NeuraiZK/v2";
var NZK_FAMILIES = Object.freeze({ legacy: 0, ecdsa: 1, pq: 2 });
var NZK_ARGON2ID = Object.freeze({ t: 3, m: 64 * 1024, p: 1, dkLen: 64 });
var NZK_HRP = Object.freeze({ mainnet: "nzk", testnet: "tnzk", regtest: "rnzk" });
var NZK_DEFAULT_GAP = 20;
var NZK_MAX_GAP = 1e3;
function fail(reason) {
  throw new Error("nzk: " + reason);
}
function concat(...parts) {
  const out = new Uint8Array(parts.reduce((n, part) => n + part.length, 0));
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}
function u32le(value) {
  const out = new Uint8Array(4);
  new DataView(out.buffer).setUint32(0, value, true);
  return out;
}
var CHARSET = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";
var BECH32M_CONST = 734539939;
function polymod(values) {
  const gen = [996825010, 642813549, 513874426, 1027748829, 705979059];
  let chk = 1;
  for (const v of values) {
    const top = chk >>> 25;
    chk = (chk & 33554431) << 5 ^ v;
    for (let i = 0; i < 5; i++) if (top >>> i & 1) chk ^= gen[i];
  }
  return chk >>> 0;
}
function expandHrp(hrp) {
  const codes = Array.from(hrp, (c) => c.charCodeAt(0));
  return [...codes.map((c) => c >> 5), 0, ...codes.map((c) => c & 31)];
}
function convertBits(data, from, to, pad) {
  let acc = 0, bits = 0;
  const out = [], max = (1 << to) - 1;
  for (const value of data) {
    acc = (acc << from | value) & 16777215;
    bits += from;
    while (bits >= to) {
      bits -= to;
      out.push(acc >> bits & max);
    }
  }
  if (pad) {
    if (bits) out.push(acc << to - bits & max);
  } else if (bits >= from || acc << to - bits & max) fail("invalid bit padding");
  return out;
}
function bech32mEncode(hrp, bytes6) {
  if (!/^[a-z]{1,83}$/.test(hrp)) fail("invalid HRP");
  const data = convertBits(bytes6, 8, 5, true);
  const mod3 = polymod([...expandHrp(hrp), ...data, 0, 0, 0, 0, 0, 0]) ^ BECH32M_CONST;
  const checksum2 = [0, 1, 2, 3, 4, 5].map((i) => mod3 >>> 5 * (5 - i) & 31);
  return hrp + "1" + [...data, ...checksum2].map((v) => CHARSET[v]).join("");
}
function bech32mDecode(text4) {
  if (typeof text4 !== "string" || text4.length > 1023) fail("address must be a string");
  if (text4 !== text4.toLowerCase() && text4 !== text4.toUpperCase()) fail("mixed-case address");
  const s = text4.toLowerCase();
  const sep = s.lastIndexOf("1");
  if (sep < 1 || s.length - sep - 1 < 6) fail("malformed address");
  const hrp = s.slice(0, sep);
  const data = Array.from(s.slice(sep + 1), (c) => {
    const v = CHARSET.indexOf(c);
    if (v < 0) fail("invalid address character");
    return v;
  });
  if (polymod([...expandHrp(hrp), ...data]) !== BECH32M_CONST) fail("invalid bech32m checksum");
  return { hrp, bytes: Uint8Array.from(convertBits(data.slice(0, -6), 5, 8, false)) };
}
async function walletSeedFromMnemonic(mnemonic, passphrase = "") {
  if (typeof mnemonic !== "string" || !mnemonic.trim()) fail("mnemonic required");
  if (typeof passphrase !== "string") fail("passphrase must be a string");
  const canonical3 = mnemonic.normalize("NFKD").trim().split(/\s+/u).join(" ");
  if (!validateMnemonic(canonical3, wordlist)) fail("invalid English BIP39 mnemonic");
  return pbkdf2Async(
    sha5122,
    utf82.encode(canonical3),
    utf82.encode("mnemonic" + passphrase.normalize("NFKD")),
    { c: 2048, dkLen: 64 }
  );
}
async function deriveZkRoot(seed, zkPassphrase = "") {
  if (!(seed instanceof Uint8Array) || seed.length !== 64) fail("wallet seed must be 64 bytes");
  if (typeof zkPassphrase !== "string") fail("ZK passphrase must be a string");
  const z = utf82.encode(zkPassphrase.normalize("NFKD"));
  if (z.length > 4294967295) fail("ZK passphrase is too long");
  const password = concat(seed, u32le(z.length), z);
  try {
    return await argon2idAsync(password, label("root"), { ...NZK_ARGON2ID, version: 19, maxmem: NZK_ARGON2ID.m * 1024 });
  } finally {
    password.fill(0);
    z.fill(0);
  }
}

// node_modules/@noble/curves/utils.js
var abytes4 = (value, length, title) => abytes(value, length, title);
var anumber5 = anumber;
var bytesToHex4 = bytesToHex;
var concatBytes3 = (...arrays) => concatBytes(...arrays);
var hexToBytes4 = (hex11) => hexToBytes(hex11);
var isBytes5 = isBytes;
var _0n = /* @__PURE__ */ BigInt(0);
var _1n = /* @__PURE__ */ BigInt(1);
function abool2(value, title = "") {
  if (typeof value !== "boolean") {
    const prefix3 = title && `"${title}" `;
    throw new TypeError(prefix3 + "expected boolean, got type=" + typeof value);
  }
  return value;
}
function abignumber(n) {
  if (typeof n === "bigint") {
    if (!isPosBig(n))
      throw new RangeError("positive bigint expected, got " + n);
  } else
    anumber5(n);
  return n;
}
function asafenumber(value, title = "") {
  if (typeof value !== "number") {
    const prefix3 = title && `"${title}" `;
    throw new TypeError(prefix3 + "expected number, got type=" + typeof value);
  }
  if (!Number.isSafeInteger(value)) {
    const prefix3 = title && `"${title}" `;
    throw new RangeError(prefix3 + "expected safe integer, got " + value);
  }
}
function hexToNumber2(hex11) {
  if (typeof hex11 !== "string")
    throw new TypeError("hex string expected, got " + typeof hex11);
  return hex11 === "" ? _0n : BigInt("0x" + hex11);
}
function bytesToNumberBE2(bytes6) {
  return hexToNumber2(bytesToHex(bytes6));
}
function bytesToNumberLE(bytes6) {
  return hexToNumber2(bytesToHex(copyBytes2(abytes(bytes6)).reverse()));
}
function numberToBytesBE2(n, len) {
  anumber(len);
  if (len === 0)
    throw new RangeError("zero length");
  n = abignumber(n);
  const hex11 = n.toString(16);
  if (hex11.length > len * 2)
    throw new RangeError("number too large");
  return hexToBytes(hex11.padStart(len * 2, "0"));
}
function numberToBytesLE(n, len) {
  return numberToBytesBE2(n, len).reverse();
}
function equalBytes2(a, b) {
  a = abytes4(a);
  b = abytes4(b);
  if (a.length !== b.length)
    return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++)
    diff |= a[i] ^ b[i];
  return diff === 0;
}
function copyBytes2(bytes6) {
  return Uint8Array.from(abytes4(bytes6));
}
function asciiToBytes(ascii3) {
  if (typeof ascii3 !== "string")
    throw new TypeError("ascii string expected, got " + typeof ascii3);
  return Uint8Array.from(ascii3, (c, i) => {
    const charCode = c.charCodeAt(0);
    if (c.length !== 1 || charCode > 127) {
      throw new RangeError(`string contains non-ASCII character "${ascii3[i]}" with code ${charCode} at position ${i}`);
    }
    return charCode;
  });
}
var isPosBig = (n) => typeof n === "bigint" && _0n <= n;
function inRange(n, min, max) {
  return isPosBig(n) && isPosBig(min) && isPosBig(max) && min <= n && n < max;
}
function aInRange(title, n, min, max) {
  if (!inRange(n, min, max))
    throw new RangeError("expected valid " + title + ": " + min + " <= n < " + max + ", got " + n);
}
function bitLen(n) {
  if (n < _0n)
    throw new Error("expected non-negative bigint, got " + n);
  let len;
  for (len = 0; n > _0n; n >>= _1n, len += 1)
    ;
  return len;
}
var bitMask = (n) => (_1n << BigInt(n)) - _1n;
function validateObject(object2, fields = {}, optFields = {}) {
  if (Object.prototype.toString.call(object2) !== "[object Object]")
    throw new TypeError("expected valid options object");
  function checkField(fieldName, expectedType, isOpt) {
    if (!isOpt && expectedType !== "function" && !Object.hasOwn(object2, fieldName))
      throw new TypeError(`param "${fieldName}" is invalid: expected own property`);
    const val = object2[fieldName];
    if (isOpt && val === void 0)
      return;
    const current = typeof val;
    if (current !== expectedType || val === null)
      throw new TypeError(`param "${fieldName}" is invalid: expected ${expectedType}, got ${current}`);
  }
  const iter = (f, isOpt) => Object.entries(f).forEach(([k, v]) => checkField(k, v, isOpt));
  iter(fields, false);
  iter(optFields, true);
}
var notImplemented = () => {
  throw new Error("not implemented");
};

// node_modules/@noble/curves/abstract/modular.js
var _0n2 = /* @__PURE__ */ BigInt(0);
var _1n2 = /* @__PURE__ */ BigInt(1);
var _2n = /* @__PURE__ */ BigInt(2);
var _3n = /* @__PURE__ */ BigInt(3);
var _4n = /* @__PURE__ */ BigInt(4);
var _5n = /* @__PURE__ */ BigInt(5);
var _7n = /* @__PURE__ */ BigInt(7);
var _8n = /* @__PURE__ */ BigInt(8);
var _9n = /* @__PURE__ */ BigInt(9);
var _16n = /* @__PURE__ */ BigInt(16);
function mod(a, b) {
  if (b <= _0n2)
    throw new Error("mod: expected positive modulus, got " + b);
  const result = a % b;
  return result >= _0n2 ? result : b + result;
}
function pow2(x, power, modulo) {
  if (power < _0n2)
    throw new Error("pow2: expected non-negative exponent, got " + power);
  let res = x;
  while (power-- > _0n2) {
    res *= res;
    res %= modulo;
  }
  return res;
}
function invert(number, modulo) {
  if (number === _0n2)
    throw new Error("invert: expected non-zero number");
  if (modulo <= _0n2)
    throw new Error("invert: expected positive modulus, got " + modulo);
  let a = mod(number, modulo);
  let b = modulo;
  let x = _0n2, y = _1n2, u = _1n2, v = _0n2;
  while (a !== _0n2) {
    const q = b / a;
    const r = b - a * q;
    const m = x - u * q;
    const n = y - v * q;
    b = a, a = r, x = u, y = v, u = m, v = n;
  }
  const gcd2 = b;
  if (gcd2 !== _1n2)
    throw new Error("invert: does not exist");
  return mod(x, modulo);
}
function assertIsSquare(Fp2, root, n) {
  const F = Fp2;
  if (!F.eql(F.sqr(root), n))
    throw new Error("Cannot find square root");
}
function sqrt3mod4(Fp2, n) {
  const F = Fp2;
  const p1div4 = (F.ORDER + _1n2) / _4n;
  const root = F.pow(n, p1div4);
  assertIsSquare(F, root, n);
  return root;
}
function sqrt5mod8(Fp2, n) {
  const F = Fp2;
  const p5div8 = (F.ORDER - _5n) / _8n;
  const n2 = F.mul(n, _2n);
  const v = F.pow(n2, p5div8);
  const nv = F.mul(n, v);
  const i = F.mul(F.mul(nv, _2n), v);
  const root = F.mul(nv, F.sub(i, F.ONE));
  assertIsSquare(F, root, n);
  return root;
}
function sqrt9mod16(P2) {
  const Fp_ = Field(P2);
  const tn = tonelliShanks(P2);
  const c1 = tn(Fp_, Fp_.neg(Fp_.ONE));
  const c2 = tn(Fp_, c1);
  const c3 = tn(Fp_, Fp_.neg(c1));
  const c4 = (P2 + _7n) / _16n;
  return ((Fp2, n) => {
    const F = Fp2;
    let tv1 = F.pow(n, c4);
    let tv2 = F.mul(tv1, c1);
    const tv3 = F.mul(tv1, c2);
    const tv4 = F.mul(tv1, c3);
    const e1 = F.eql(F.sqr(tv2), n);
    const e2 = F.eql(F.sqr(tv3), n);
    tv1 = F.cmov(tv1, tv2, e1);
    tv2 = F.cmov(tv4, tv3, e2);
    const e3 = F.eql(F.sqr(tv2), n);
    const root = F.cmov(tv1, tv2, e3);
    assertIsSquare(F, root, n);
    return root;
  });
}
function tonelliShanks(P2) {
  if (P2 < _3n)
    throw new Error("sqrt is not defined for small field");
  let Q = P2 - _1n2;
  let S = 0;
  while (Q % _2n === _0n2) {
    Q /= _2n;
    S++;
  }
  let Z = _2n;
  const _Fp = Field(P2);
  while (FpLegendre(_Fp, Z) === 1) {
    if (Z++ > 1e3)
      throw new Error("Cannot find square root: probably non-prime P");
  }
  if (S === 1)
    return sqrt3mod4;
  let cc = _Fp.pow(Z, Q);
  const Q1div2 = (Q + _1n2) / _2n;
  return function tonelliSlow(Fp2, n) {
    const F = Fp2;
    if (F.is0(n))
      return n;
    if (FpLegendre(F, n) !== 1)
      throw new Error("Cannot find square root");
    let M = S;
    let c = F.mul(F.ONE, cc);
    let t = F.pow(n, Q);
    let R = F.pow(n, Q1div2);
    while (!F.eql(t, F.ONE)) {
      if (F.is0(t))
        return F.ZERO;
      let i = 1;
      let t_tmp = F.sqr(t);
      while (!F.eql(t_tmp, F.ONE)) {
        i++;
        t_tmp = F.sqr(t_tmp);
        if (i === M)
          throw new Error("Cannot find square root");
      }
      const exponent = _1n2 << BigInt(M - i - 1);
      const b = F.pow(c, exponent);
      M = i;
      c = F.sqr(b);
      t = F.mul(t, c);
      R = F.mul(R, b);
    }
    return R;
  };
}
function FpSqrt(P2) {
  if (P2 % _4n === _3n)
    return sqrt3mod4;
  if (P2 % _8n === _5n)
    return sqrt5mod8;
  if (P2 % _16n === _9n)
    return sqrt9mod16(P2);
  return tonelliShanks(P2);
}
var isNegativeLE = (num2, modulo) => (mod(num2, modulo) & _1n2) === _1n2;
var FIELD_FIELDS = [
  "create",
  "isValid",
  "is0",
  "neg",
  "inv",
  "sqrt",
  "sqr",
  "eql",
  "add",
  "sub",
  "mul",
  "pow",
  "div",
  "addN",
  "subN",
  "mulN",
  "sqrN"
];
function validateField(field2) {
  const initial = {
    ORDER: "bigint",
    BYTES: "number",
    BITS: "number"
  };
  const opts = FIELD_FIELDS.reduce((map, val) => {
    map[val] = "function";
    return map;
  }, initial);
  validateObject(field2, opts);
  asafenumber(field2.BYTES, "BYTES");
  asafenumber(field2.BITS, "BITS");
  if (field2.BYTES < 1 || field2.BITS < 1)
    throw new Error("invalid field: expected BYTES/BITS > 0");
  if (field2.ORDER <= _1n2)
    throw new Error("invalid field: expected ORDER > 1, got " + field2.ORDER);
  return field2;
}
function FpPow(Fp2, num2, power) {
  const F = Fp2;
  if (power < _0n2)
    throw new Error("invalid exponent, negatives unsupported");
  if (power === _0n2)
    return F.ONE;
  if (power === _1n2)
    return num2;
  let p = F.ONE;
  let d = num2;
  while (power > _0n2) {
    if (power & _1n2)
      p = F.mul(p, d);
    d = F.sqr(d);
    power >>= _1n2;
  }
  return p;
}
function FpInvertBatch(Fp2, nums, passZero = false) {
  const F = Fp2;
  const inverted = new Array(nums.length).fill(passZero ? F.ZERO : void 0);
  const multipliedAcc = nums.reduce((acc, num2, i) => {
    if (F.is0(num2))
      return acc;
    inverted[i] = acc;
    return F.mul(acc, num2);
  }, F.ONE);
  const invertedAcc = F.inv(multipliedAcc);
  nums.reduceRight((acc, num2, i) => {
    if (F.is0(num2))
      return acc;
    inverted[i] = F.mul(acc, inverted[i]);
    return F.mul(acc, num2);
  }, invertedAcc);
  return inverted;
}
function FpLegendre(Fp2, n) {
  const F = Fp2;
  const p1mod2 = (F.ORDER - _1n2) / _2n;
  const powered = F.pow(n, p1mod2);
  const yes = F.eql(powered, F.ONE);
  const zero = F.eql(powered, F.ZERO);
  const no = F.eql(powered, F.neg(F.ONE));
  if (!yes && !zero && !no)
    throw new Error("invalid Legendre symbol result");
  return yes ? 1 : zero ? 0 : -1;
}
function nLength(n, nBitLength) {
  if (nBitLength !== void 0)
    anumber5(nBitLength);
  if (n <= _0n2)
    throw new Error("invalid n length: expected positive n, got " + n);
  if (nBitLength !== void 0 && nBitLength < 1)
    throw new Error("invalid n length: expected positive bit length, got " + nBitLength);
  const bits = bitLen(n);
  if (nBitLength !== void 0 && nBitLength < bits)
    throw new Error(`invalid n length: expected bit length (${bits}) >= n.length (${nBitLength})`);
  const _nBitLength = nBitLength !== void 0 ? nBitLength : bits;
  const nByteLength = Math.ceil(_nBitLength / 8);
  return { nBitLength: _nBitLength, nByteLength };
}
var FIELD_SQRT = /* @__PURE__ */ new WeakMap();
var _Field = class {
  ORDER;
  BITS;
  BYTES;
  isLE;
  ZERO = _0n2;
  ONE = _1n2;
  _lengths;
  _mod;
  constructor(ORDER, opts = {}) {
    if (ORDER <= _1n2)
      throw new Error("invalid field: expected ORDER > 1, got " + ORDER);
    let _nbitLength = void 0;
    this.isLE = false;
    if (opts != null && typeof opts === "object") {
      if (typeof opts.BITS === "number")
        _nbitLength = opts.BITS;
      if (typeof opts.sqrt === "function")
        Object.defineProperty(this, "sqrt", { value: opts.sqrt, enumerable: true });
      if (typeof opts.isLE === "boolean")
        this.isLE = opts.isLE;
      if (opts.allowedLengths)
        this._lengths = Object.freeze(opts.allowedLengths.slice());
      if (typeof opts.modFromBytes === "boolean")
        this._mod = opts.modFromBytes;
    }
    const { nBitLength, nByteLength } = nLength(ORDER, _nbitLength);
    if (nByteLength > 2048)
      throw new Error("invalid field: expected ORDER of <= 2048 bytes");
    this.ORDER = ORDER;
    this.BITS = nBitLength;
    this.BYTES = nByteLength;
    Object.freeze(this);
  }
  create(num2) {
    return mod(num2, this.ORDER);
  }
  isValid(num2) {
    if (typeof num2 !== "bigint")
      throw new TypeError("invalid field element: expected bigint, got " + typeof num2);
    return _0n2 <= num2 && num2 < this.ORDER;
  }
  is0(num2) {
    return num2 === _0n2;
  }
  // is valid and invertible
  isValidNot0(num2) {
    return !this.is0(num2) && this.isValid(num2);
  }
  isOdd(num2) {
    return (num2 & _1n2) === _1n2;
  }
  neg(num2) {
    return mod(-num2, this.ORDER);
  }
  eql(lhs, rhs) {
    return lhs === rhs;
  }
  sqr(num2) {
    return mod(num2 * num2, this.ORDER);
  }
  add(lhs, rhs) {
    return mod(lhs + rhs, this.ORDER);
  }
  sub(lhs, rhs) {
    return mod(lhs - rhs, this.ORDER);
  }
  mul(lhs, rhs) {
    return mod(lhs * rhs, this.ORDER);
  }
  pow(num2, power) {
    return FpPow(this, num2, power);
  }
  div(lhs, rhs) {
    return mod(lhs * invert(rhs, this.ORDER), this.ORDER);
  }
  // Same as above, but doesn't normalize
  sqrN(num2) {
    return num2 * num2;
  }
  addN(lhs, rhs) {
    return lhs + rhs;
  }
  subN(lhs, rhs) {
    return lhs - rhs;
  }
  mulN(lhs, rhs) {
    return lhs * rhs;
  }
  inv(num2) {
    return invert(num2, this.ORDER);
  }
  sqrt(num2) {
    let sqrt = FIELD_SQRT.get(this);
    if (!sqrt)
      FIELD_SQRT.set(this, sqrt = FpSqrt(this.ORDER));
    return sqrt(this, num2);
  }
  toBytes(num2) {
    return this.isLE ? numberToBytesLE(num2, this.BYTES) : numberToBytesBE2(num2, this.BYTES);
  }
  fromBytes(bytes6, skipValidation = false) {
    abytes4(bytes6);
    const { _lengths: allowedLengths, BYTES, isLE: isLE3, ORDER, _mod: modFromBytes } = this;
    if (allowedLengths) {
      if (bytes6.length < 1 || !allowedLengths.includes(bytes6.length) || bytes6.length > BYTES) {
        throw new Error("Field.fromBytes: expected " + allowedLengths + " bytes, got " + bytes6.length);
      }
      const padded = new Uint8Array(BYTES);
      padded.set(bytes6, isLE3 ? 0 : padded.length - bytes6.length);
      bytes6 = padded;
    }
    if (bytes6.length !== BYTES)
      throw new Error("Field.fromBytes: expected " + BYTES + " bytes, got " + bytes6.length);
    let scalar = isLE3 ? bytesToNumberLE(bytes6) : bytesToNumberBE2(bytes6);
    if (modFromBytes)
      scalar = mod(scalar, ORDER);
    if (!skipValidation) {
      if (!this.isValid(scalar))
        throw new Error("invalid field element: outside of range 0..ORDER");
    }
    return scalar;
  }
  // TODO: we don't need it here, move out to separate fn
  invertBatch(lst) {
    return FpInvertBatch(this, lst);
  }
  // We can't move this out because Fp6, Fp12 implement it
  // and it's unclear what to return in there.
  cmov(a, b, condition) {
    abool2(condition, "condition");
    return condition ? b : a;
  }
};
Object.freeze(_Field.prototype);
function Field(ORDER, opts = {}) {
  return new _Field(ORDER, opts);
}

// node_modules/@noble/curves/abstract/curve.js
var _0n3 = /* @__PURE__ */ BigInt(0);
var _1n3 = /* @__PURE__ */ BigInt(1);
function negateCt(condition, item) {
  const neg = item.negate();
  return condition ? neg : item;
}
function normalizeZ(c, points) {
  const invertedZs = FpInvertBatch(c.Fp, points.map((p) => p.Z));
  return points.map((p, i) => c.fromAffine(p.toAffine(invertedZs[i])));
}
function validateW(W, bits) {
  if (!Number.isSafeInteger(W) || W <= 0 || W > bits)
    throw new Error("invalid window size, expected [1.." + bits + "], got W=" + W);
}
function calcWOpts(W, scalarBits) {
  validateW(W, scalarBits);
  const windows = Math.ceil(scalarBits / W) + 1;
  const windowSize = 2 ** (W - 1);
  const maxNumber = 2 ** W;
  const mask = bitMask(W);
  const shiftBy = BigInt(W);
  return { windows, windowSize, mask, maxNumber, shiftBy };
}
function calcOffsets(n, window, wOpts) {
  const { windowSize, mask, maxNumber, shiftBy } = wOpts;
  let wbits = Number(n & mask);
  let nextN = n >> shiftBy;
  if (wbits > windowSize) {
    wbits -= maxNumber;
    nextN += _1n3;
  }
  const offsetStart = window * windowSize;
  const offset = offsetStart + Math.abs(wbits) - 1;
  const isZero2 = wbits === 0;
  const isNeg = wbits < 0;
  const isNegF = window % 2 !== 0;
  const offsetF = offsetStart;
  return { nextN, offset, isZero: isZero2, isNeg, isNegF, offsetF };
}
var pointPrecomputes = /* @__PURE__ */ new WeakMap();
var pointWindowSizes = /* @__PURE__ */ new WeakMap();
function getW(P2) {
  return pointWindowSizes.get(P2) || 1;
}
function assert0(n) {
  if (n !== _0n3)
    throw new Error("invalid wNAF");
}
var wNAF = class {
  BASE;
  ZERO;
  Fn;
  bits;
  // Parametrized with a given Point class (not individual point)
  constructor(Point2, bits) {
    this.BASE = Point2.BASE;
    this.ZERO = Point2.ZERO;
    this.Fn = Point2.Fn;
    this.bits = bits;
  }
  // non-const time multiplication ladder
  _unsafeLadder(elm, n, p = this.ZERO) {
    let d = elm;
    while (n > _0n3) {
      if (n & _1n3)
        p = p.add(d);
      d = d.double();
      n >>= _1n3;
    }
    return p;
  }
  /**
   * Creates a wNAF precomputation window. Used for caching.
   * Default window size is set by `utils.precompute()` and is equal to 8.
   * Number of precomputed points depends on the curve size:
   * 2^(𝑊−1) * (Math.ceil(𝑛 / 𝑊) + 1), where:
   * - 𝑊 is the window size
   * - 𝑛 is the bitlength of the curve order.
   * For a 256-bit curve and window size 8, the number of precomputed points is 128 * 33 = 4224.
   * @param point - Point instance
   * @param W - window size
   * @returns precomputed point tables flattened to a single array
   */
  precomputeWindow(point3, W) {
    const { windows, windowSize } = calcWOpts(W, this.bits);
    const points = [];
    let p = point3;
    let base = p;
    for (let window = 0; window < windows; window++) {
      base = p;
      points.push(base);
      for (let i = 1; i < windowSize; i++) {
        base = base.add(p);
        points.push(base);
      }
      p = base.double();
    }
    return points;
  }
  /**
   * Implements ec multiplication using precomputed tables and w-ary non-adjacent form.
   * More compact implementation:
   * https://github.com/paulmillr/noble-secp256k1/blob/47cb1669b6e506ad66b35fe7d76132ae97465da2/index.ts#L502-L541
   * @returns real and fake (for const-time) points
   */
  wNAF(W, precomputes, n) {
    if (!this.Fn.isValid(n))
      throw new Error("invalid scalar");
    let p = this.ZERO;
    let f = this.BASE;
    const wo = calcWOpts(W, this.bits);
    for (let window = 0; window < wo.windows; window++) {
      const { nextN, offset, isZero: isZero2, isNeg, isNegF, offsetF } = calcOffsets(n, window, wo);
      n = nextN;
      if (isZero2) {
        f = f.add(negateCt(isNegF, precomputes[offsetF]));
      } else {
        p = p.add(negateCt(isNeg, precomputes[offset]));
      }
    }
    assert0(n);
    return { p, f };
  }
  /**
   * Implements unsafe EC multiplication using precomputed tables
   * and w-ary non-adjacent form.
   * @param acc - accumulator point to add result of multiplication
   * @returns point
   */
  wNAFUnsafe(W, precomputes, n, acc = this.ZERO) {
    const wo = calcWOpts(W, this.bits);
    for (let window = 0; window < wo.windows; window++) {
      if (n === _0n3)
        break;
      const { nextN, offset, isZero: isZero2, isNeg } = calcOffsets(n, window, wo);
      n = nextN;
      if (isZero2) {
        continue;
      } else {
        const item = precomputes[offset];
        acc = acc.add(isNeg ? item.negate() : item);
      }
    }
    assert0(n);
    return acc;
  }
  getPrecomputes(W, point3, transform) {
    let comp = pointPrecomputes.get(point3);
    if (!comp) {
      comp = this.precomputeWindow(point3, W);
      if (W !== 1) {
        if (typeof transform === "function")
          comp = transform(comp);
        pointPrecomputes.set(point3, comp);
      }
    }
    return comp;
  }
  cached(point3, scalar, transform) {
    const W = getW(point3);
    return this.wNAF(W, this.getPrecomputes(W, point3, transform), scalar);
  }
  unsafe(point3, scalar, transform, prev) {
    const W = getW(point3);
    if (W === 1)
      return this._unsafeLadder(point3, scalar, prev);
    return this.wNAFUnsafe(W, this.getPrecomputes(W, point3, transform), scalar, prev);
  }
  // We calculate precomputes for elliptic curve point multiplication
  // using windowed method. This specifies window size and
  // stores precomputed values. Usually only base point would be precomputed.
  createCache(P2, W) {
    validateW(W, this.bits);
    pointWindowSizes.set(P2, W);
    pointPrecomputes.delete(P2);
  }
  hasCache(elm) {
    return getW(elm) !== 1;
  }
};
function createField(order, field2, isLE3) {
  if (field2) {
    if (field2.ORDER !== order)
      throw new Error("Field.ORDER must match order: Fp == p, Fn == n");
    validateField(field2);
    return field2;
  } else {
    return Field(order, { isLE: isLE3 });
  }
}
function createCurveFields(type, CURVE, curveOpts = {}, FpFnLE) {
  if (FpFnLE === void 0)
    FpFnLE = type === "edwards";
  if (!CURVE || typeof CURVE !== "object")
    throw new Error(`expected valid ${type} CURVE object`);
  for (const p of ["p", "n", "h"]) {
    const val = CURVE[p];
    if (!(typeof val === "bigint" && val > _0n3))
      throw new Error(`CURVE.${p} must be positive bigint`);
  }
  const Fp2 = createField(CURVE.p, curveOpts.Fp, FpFnLE);
  const Fn2 = createField(CURVE.n, curveOpts.Fn, FpFnLE);
  const _b = type === "weierstrass" ? "b" : "d";
  const params = ["Gx", "Gy", "a", _b];
  for (const p of params) {
    if (!Fp2.isValid(CURVE[p]))
      throw new Error(`CURVE.${p} must be valid field element of CURVE.Fp`);
  }
  CURVE = Object.freeze(Object.assign({}, CURVE));
  return { CURVE, Fp: Fp2, Fn: Fn2 };
}

// node_modules/@noble/curves/abstract/edwards.js
var _0n4 = /* @__PURE__ */ BigInt(0);
var _1n4 = /* @__PURE__ */ BigInt(1);
var _2n2 = /* @__PURE__ */ BigInt(2);
var _8n2 = /* @__PURE__ */ BigInt(8);
function isEdValidXY(Fp2, CURVE, x, y) {
  const x2 = Fp2.sqr(x);
  const y2 = Fp2.sqr(y);
  const left = Fp2.add(Fp2.mul(CURVE.a, x2), y2);
  const right = Fp2.add(Fp2.ONE, Fp2.mul(CURVE.d, Fp2.mul(x2, y2)));
  return Fp2.eql(left, right);
}
function edwards(params, extraOpts = {}) {
  const opts = extraOpts;
  const validated = createCurveFields("edwards", params, opts, opts.FpFnLE);
  const { Fp: Fp2, Fn: Fn2 } = validated;
  let CURVE = validated.CURVE;
  const { h: cofactor } = CURVE;
  validateObject(opts, {}, { uvRatio: "function" });
  const MASK = _2n2 << BigInt(Fn2.BYTES * 8) - _1n4;
  const modP = (n) => Fp2.create(n);
  const uvRatio2 = opts.uvRatio === void 0 ? (u, v) => {
    try {
      return { isValid: true, value: Fp2.sqrt(Fp2.div(u, v)) };
    } catch (e) {
      return { isValid: false, value: _0n4 };
    }
  } : opts.uvRatio;
  if (!isEdValidXY(Fp2, CURVE, CURVE.Gx, CURVE.Gy))
    throw new Error("bad curve params: generator point");
  function acoord(title, n, banZero = false) {
    const min = banZero ? _1n4 : _0n4;
    aInRange("coordinate " + title, n, min, MASK);
    return n;
  }
  function aedpoint(other) {
    if (!(other instanceof Point2))
      throw new Error("EdwardsPoint expected");
  }
  class Point2 {
    // base / generator point
    static BASE = new Point2(CURVE.Gx, CURVE.Gy, _1n4, modP(CURVE.Gx * CURVE.Gy));
    // zero / infinity / identity point
    static ZERO = new Point2(_0n4, _1n4, _1n4, _0n4);
    // 0, 1, 1, 0
    // math field
    static Fp = Fp2;
    // scalar field
    static Fn = Fn2;
    X;
    Y;
    Z;
    T;
    constructor(X, Y, Z, T) {
      this.X = acoord("x", X);
      this.Y = acoord("y", Y);
      this.Z = acoord("z", Z, true);
      this.T = acoord("t", T);
      Object.freeze(this);
    }
    static CURVE() {
      return CURVE;
    }
    /**
     * Create one extended Edwards point from affine coordinates.
     * Does NOT validate that the point is on-curve or torsion-free.
     * Use `.assertValidity()` on adversarial inputs.
     */
    static fromAffine(p) {
      if (p instanceof Point2)
        throw new Error("extended point not allowed");
      const { x, y } = p || {};
      acoord("x", x);
      acoord("y", y);
      return new Point2(x, y, _1n4, modP(x * y));
    }
    // Uses algo from RFC8032 5.1.3.
    static fromBytes(bytes6, zip215 = false) {
      const len = Fp2.BYTES;
      const { a, d } = CURVE;
      bytes6 = copyBytes2(abytes4(bytes6, len, "point"));
      abool2(zip215, "zip215");
      const normed = copyBytes2(bytes6);
      const lastByte = bytes6[len - 1];
      normed[len - 1] = lastByte & ~128;
      const y = bytesToNumberLE(normed);
      const max = zip215 ? MASK : Fp2.ORDER;
      aInRange("point.y", y, _0n4, max);
      const y2 = modP(y * y);
      const u = modP(y2 - _1n4);
      const v = modP(d * y2 - a);
      let { isValid, value: x } = uvRatio2(u, v);
      if (!isValid)
        throw new Error("bad point: invalid y coordinate");
      const isXOdd = (x & _1n4) === _1n4;
      const isLastByteOdd = (lastByte & 128) !== 0;
      if (!zip215 && x === _0n4 && isLastByteOdd)
        throw new Error("bad point: x=0 and x_0=1");
      if (isLastByteOdd !== isXOdd)
        x = modP(-x);
      return Point2.fromAffine({ x, y });
    }
    static fromHex(hex11, zip215 = false) {
      return Point2.fromBytes(hexToBytes4(hex11), zip215);
    }
    get x() {
      return this.toAffine().x;
    }
    get y() {
      return this.toAffine().y;
    }
    precompute(windowSize = 8, isLazy = true) {
      wnaf.createCache(this, windowSize);
      if (!isLazy)
        this.multiply(_2n2);
      return this;
    }
    // Useful in fromAffine() - not for fromBytes(), which always created valid points.
    assertValidity() {
      const p = this;
      const { a, d } = CURVE;
      if (p.is0())
        throw new Error("bad point: ZERO");
      const { X, Y, Z, T } = p;
      const X2 = modP(X * X);
      const Y2 = modP(Y * Y);
      const Z2 = modP(Z * Z);
      const Z4 = modP(Z2 * Z2);
      const aX2 = modP(X2 * a);
      const left = modP(Z2 * modP(aX2 + Y2));
      const right = modP(Z4 + modP(d * modP(X2 * Y2)));
      if (left !== right)
        throw new Error("bad point: equation left != right (1)");
      const XY = modP(X * Y);
      const ZT = modP(Z * T);
      if (XY !== ZT)
        throw new Error("bad point: equation left != right (2)");
    }
    // Compare one point to another.
    equals(other) {
      aedpoint(other);
      const { X: X1, Y: Y1, Z: Z1 } = this;
      const { X: X2, Y: Y2, Z: Z2 } = other;
      const X1Z2 = modP(X1 * Z2);
      const X2Z1 = modP(X2 * Z1);
      const Y1Z2 = modP(Y1 * Z2);
      const Y2Z1 = modP(Y2 * Z1);
      return X1Z2 === X2Z1 && Y1Z2 === Y2Z1;
    }
    is0() {
      return this.equals(Point2.ZERO);
    }
    negate() {
      return new Point2(modP(-this.X), this.Y, this.Z, modP(-this.T));
    }
    // Fast algo for doubling Extended Point.
    // https://hyperelliptic.org/EFD/g1p/auto-twisted-extended.html#doubling-dbl-2008-hwcd
    // Cost: 4M + 4S + 1*a + 6add + 1*2.
    double() {
      const { a } = CURVE;
      const { X: X1, Y: Y1, Z: Z1 } = this;
      const A = modP(X1 * X1);
      const B = modP(Y1 * Y1);
      const C = modP(_2n2 * modP(Z1 * Z1));
      const D = modP(a * A);
      const x1y1 = X1 + Y1;
      const E = modP(modP(x1y1 * x1y1) - A - B);
      const G2 = D + B;
      const F = G2 - C;
      const H = D - B;
      const X3 = modP(E * F);
      const Y3 = modP(G2 * H);
      const T3 = modP(E * H);
      const Z3 = modP(F * G2);
      return new Point2(X3, Y3, Z3, T3);
    }
    // Fast algo for adding 2 Extended Points.
    // https://hyperelliptic.org/EFD/g1p/auto-twisted-extended.html#addition-add-2008-hwcd
    // Cost: 9M + 1*a + 1*d + 7add.
    add(other) {
      aedpoint(other);
      const { a, d } = CURVE;
      const { X: X1, Y: Y1, Z: Z1, T: T1 } = this;
      const { X: X2, Y: Y2, Z: Z2, T: T2 } = other;
      const A = modP(X1 * X2);
      const B = modP(Y1 * Y2);
      const C = modP(T1 * d * T2);
      const D = modP(Z1 * Z2);
      const E = modP((X1 + Y1) * (X2 + Y2) - A - B);
      const F = D - C;
      const G2 = D + C;
      const H = modP(B - a * A);
      const X3 = modP(E * F);
      const Y3 = modP(G2 * H);
      const T3 = modP(E * H);
      const Z3 = modP(F * G2);
      return new Point2(X3, Y3, Z3, T3);
    }
    subtract(other) {
      aedpoint(other);
      return this.add(other.negate());
    }
    // Constant-time multiplication.
    multiply(scalar) {
      if (!Fn2.isValidNot0(scalar))
        throw new RangeError("invalid scalar: expected 1 <= sc < curve.n");
      const { p, f } = wnaf.cached(this, scalar, (p2) => normalizeZ(Point2, p2));
      return normalizeZ(Point2, [p, f])[0];
    }
    // Non-constant-time multiplication. Uses double-and-add algorithm.
    // It's faster, but should only be used when you don't care about
    // an exposed private key e.g. sig verification.
    // Keeps the same subgroup-scalar contract: 0 is allowed for public-scalar callers, but
    // n and larger values are rejected instead of being reduced mod n to the identity point.
    multiplyUnsafe(scalar) {
      if (!Fn2.isValid(scalar))
        throw new RangeError("invalid scalar: expected 0 <= sc < curve.n");
      if (scalar === _0n4)
        return Point2.ZERO;
      if (this.is0() || scalar === _1n4)
        return this;
      return wnaf.unsafe(this, scalar, (p) => normalizeZ(Point2, p));
    }
    // Checks if point is of small order.
    // If you add something to small order point, you will have "dirty"
    // point with torsion component.
    // Clears cofactor and checks if the result is 0.
    isSmallOrder() {
      return this.clearCofactor().is0();
    }
    // Multiplies point by curve order and checks if the result is 0.
    // Returns `false` is the point is dirty.
    isTorsionFree() {
      return wnaf.unsafe(this, CURVE.n).is0();
    }
    // Converts Extended point to default (x, y) coordinates.
    // Can accept precomputed Z^-1 - for example, from invertBatch.
    toAffine(invertedZ) {
      const p = this;
      let iz = invertedZ;
      const { X, Y, Z } = p;
      const is0 = p.is0();
      if (iz == null)
        iz = is0 ? _8n2 : Fp2.inv(Z);
      const x = modP(X * iz);
      const y = modP(Y * iz);
      const zz = Fp2.mul(Z, iz);
      if (is0)
        return { x: _0n4, y: _1n4 };
      if (zz !== _1n4)
        throw new Error("invZ was invalid");
      return { x, y };
    }
    clearCofactor() {
      if (cofactor === _1n4)
        return this;
      return this.multiplyUnsafe(cofactor);
    }
    toBytes() {
      const { x, y } = this.toAffine();
      const bytes6 = Fp2.toBytes(y);
      bytes6[bytes6.length - 1] |= x & _1n4 ? 128 : 0;
      return bytes6;
    }
    toHex() {
      return bytesToHex4(this.toBytes());
    }
    toString() {
      return `<Point ${this.is0() ? "ZERO" : this.toHex()}>`;
    }
  }
  const wnaf = new wNAF(Point2, Fn2.BITS);
  if (Fn2.BITS >= 8)
    Point2.BASE.precompute(8);
  Object.freeze(Point2.prototype);
  Object.freeze(Point2);
  return Point2;
}
var PrimeEdwardsPoint = class {
  static BASE;
  static ZERO;
  static Fp;
  static Fn;
  ep;
  /**
   * Wrap one internal Edwards representative directly.
   * This is not a canonical encoding boundary: alternate Edwards
   * representatives may still describe the same abstract wrapper element.
   */
  constructor(ep) {
    this.ep = ep;
  }
  // Static methods that must be implemented by subclasses
  static fromBytes(_bytes) {
    notImplemented();
  }
  static fromHex(_hex) {
    notImplemented();
  }
  get x() {
    return this.toAffine().x;
  }
  get y() {
    return this.toAffine().y;
  }
  // Common implementations
  clearCofactor() {
    return this;
  }
  assertValidity() {
    this.ep.assertValidity();
  }
  /**
   * Return affine coordinates of the current internal Edwards representative.
   * This is a convenience helper, not a canonical Ristretto/Decaf encoding.
   * Equal abstract elements may expose different `x` / `y`; use
   * `toBytes()` / `fromBytes()` for canonical roundtrips.
   */
  toAffine(invertedZ) {
    return this.ep.toAffine(invertedZ);
  }
  toHex() {
    return bytesToHex4(this.toBytes());
  }
  toString() {
    return this.toHex();
  }
  isTorsionFree() {
    return true;
  }
  isSmallOrder() {
    return false;
  }
  add(other) {
    this.assertSame(other);
    return this.init(this.ep.add(other.ep));
  }
  subtract(other) {
    this.assertSame(other);
    return this.init(this.ep.subtract(other.ep));
  }
  multiply(scalar) {
    return this.init(this.ep.multiply(scalar));
  }
  multiplyUnsafe(scalar) {
    return this.init(this.ep.multiplyUnsafe(scalar));
  }
  double() {
    return this.init(this.ep.double());
  }
  negate() {
    return this.init(this.ep.negate());
  }
  precompute(windowSize, isLazy) {
    this.ep.precompute(windowSize, isLazy);
    return this;
  }
};

// node_modules/@noble/curves/abstract/hash-to-curve.js
function i2osp(value, length) {
  asafenumber(value);
  asafenumber(length);
  if (length < 0 || length > 4)
    throw new Error("invalid I2OSP length: " + length);
  if (value < 0 || value > 2 ** (8 * length) - 1)
    throw new Error("invalid I2OSP input: " + value);
  const res = Array.from({ length }).fill(0);
  for (let i = length - 1; i >= 0; i--) {
    res[i] = value & 255;
    value >>>= 8;
  }
  return new Uint8Array(res);
}
function strxor(a, b) {
  const arr = new Uint8Array(a.length);
  for (let i = 0; i < a.length; i++) {
    arr[i] = a[i] ^ b[i];
  }
  return arr;
}
function normDST(DST) {
  if (!isBytes5(DST) && typeof DST !== "string")
    throw new Error("DST must be Uint8Array or ascii string");
  const dst = typeof DST === "string" ? asciiToBytes(DST) : DST;
  if (dst.length === 0)
    throw new Error("DST must be non-empty");
  return dst;
}
function expand_message_xmd(msg, DST, lenInBytes, H) {
  abytes4(msg);
  asafenumber(lenInBytes);
  DST = normDST(DST);
  if (DST.length > 255)
    DST = H(concatBytes3(asciiToBytes("H2C-OVERSIZE-DST-"), DST));
  const { outputLen: b_in_bytes, blockLen: r_in_bytes } = H;
  const ell = Math.ceil(lenInBytes / b_in_bytes);
  if (lenInBytes > 65535 || ell > 255)
    throw new Error("expand_message_xmd: invalid lenInBytes");
  const DST_prime = concatBytes3(DST, i2osp(DST.length, 1));
  const Z_pad = new Uint8Array(r_in_bytes);
  const l_i_b_str = i2osp(lenInBytes, 2);
  const b = new Array(ell);
  const b_0 = H(concatBytes3(Z_pad, msg, l_i_b_str, i2osp(0, 1), DST_prime));
  b[0] = H(concatBytes3(b_0, i2osp(1, 1), DST_prime));
  for (let i = 1; i < ell; i++) {
    const args = [strxor(b_0, b[i - 1]), i2osp(i + 1, 1), DST_prime];
    b[i] = H(concatBytes3(...args));
  }
  const pseudo_random_bytes = concatBytes3(...b);
  return pseudo_random_bytes.slice(0, lenInBytes);
}
var _DST_scalar = "HashToScalar-";

// node_modules/@noble/curves/ed25519.js
var _0n5 = /* @__PURE__ */ BigInt(0);
var _1n5 = /* @__PURE__ */ BigInt(1);
var _2n3 = /* @__PURE__ */ BigInt(2);
var _5n2 = /* @__PURE__ */ BigInt(5);
var _8n3 = /* @__PURE__ */ BigInt(8);
var ed25519_CURVE_p = /* @__PURE__ */ BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffed");
var ed25519_CURVE = /* @__PURE__ */ (() => ({
  p: ed25519_CURVE_p,
  n: BigInt("0x1000000000000000000000000000000014def9dea2f79cd65812631a5cf5d3ed"),
  h: _8n3,
  a: BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffec"),
  d: BigInt("0x52036cee2b6ffe738cc740797779e89800700a4d4141d8ab75eb4dca135978a3"),
  Gx: BigInt("0x216936d3cd6e53fec0a4e231fdd6dc5c692cc7609525a7b2c9562d608f25d51a"),
  Gy: BigInt("0x6666666666666666666666666666666666666666666666666666666666666658")
}))();
function ed25519_pow_2_252_3(x) {
  const _10n = BigInt(10), _20n = BigInt(20), _40n = BigInt(40), _80n = BigInt(80);
  const P2 = ed25519_CURVE_p;
  const x2 = x * x % P2;
  const b2 = x2 * x % P2;
  const b4 = pow2(b2, _2n3, P2) * b2 % P2;
  const b5 = pow2(b4, _1n5, P2) * x % P2;
  const b10 = pow2(b5, _5n2, P2) * b5 % P2;
  const b20 = pow2(b10, _10n, P2) * b10 % P2;
  const b40 = pow2(b20, _20n, P2) * b20 % P2;
  const b80 = pow2(b40, _40n, P2) * b40 % P2;
  const b160 = pow2(b80, _80n, P2) * b80 % P2;
  const b240 = pow2(b160, _80n, P2) * b80 % P2;
  const b250 = pow2(b240, _10n, P2) * b10 % P2;
  const pow_p_5_8 = pow2(b250, _2n3, P2) * x % P2;
  return { pow_p_5_8, b2 };
}
var ED25519_SQRT_M1 = /* @__PURE__ */ BigInt("19681161376707505956807079304988542015446066515923890162744021073123829784752");
function uvRatio(u, v) {
  const P2 = ed25519_CURVE_p;
  const v3 = mod(v * v * v, P2);
  const v7 = mod(v3 * v3 * v, P2);
  const pow = ed25519_pow_2_252_3(u * v7).pow_p_5_8;
  let x = mod(u * v3 * pow, P2);
  const vx2 = mod(v * x * x, P2);
  const root1 = x;
  const root2 = mod(x * ED25519_SQRT_M1, P2);
  const useRoot1 = vx2 === u;
  const useRoot2 = vx2 === mod(-u, P2);
  const noRoot = vx2 === mod(-u * ED25519_SQRT_M1, P2);
  if (useRoot1)
    x = root1;
  if (useRoot2 || noRoot)
    x = root2;
  if (isNegativeLE(x, P2))
    x = mod(-x, P2);
  return { isValid: useRoot1 || useRoot2, value: x };
}
var ed25519_Point = /* @__PURE__ */ edwards(ed25519_CURVE, { uvRatio });
var Fp = /* @__PURE__ */ (() => ed25519_Point.Fp)();
var Fn = /* @__PURE__ */ (() => ed25519_Point.Fn)();
var SQRT_M1 = ED25519_SQRT_M1;
var SQRT_AD_MINUS_ONE = /* @__PURE__ */ BigInt("25063068953384623474111414158702152701244531502492656460079210482610430750235");
var INVSQRT_A_MINUS_D = /* @__PURE__ */ BigInt("54469307008909316920995813868745141605393597292927456921205312896311721017578");
var ONE_MINUS_D_SQ = /* @__PURE__ */ BigInt("1159843021668779879193775521855586647937357759715417654439879720876111806838");
var D_MINUS_ONE_SQ = /* @__PURE__ */ BigInt("40440834346308536858101042469323190826248399146238708352240133220865137265952");
var invertSqrt = (number) => uvRatio(_1n5, number);
var MAX_255B = /* @__PURE__ */ BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff");
var bytes255ToNumberLE = (bytes6) => Fp.create(bytesToNumberLE(bytes6) & MAX_255B);
function calcElligatorRistrettoMap(r0) {
  const { d } = ed25519_CURVE;
  const P2 = ed25519_CURVE_p;
  const mod3 = (n) => Fp.create(n);
  const r = mod3(SQRT_M1 * r0 * r0);
  const Ns = mod3((r + _1n5) * ONE_MINUS_D_SQ);
  let c = BigInt(-1);
  const D = mod3((c - d * r) * mod3(r + d));
  let { isValid: Ns_D_is_sq, value: s } = uvRatio(Ns, D);
  let s_ = mod3(s * r0);
  if (!isNegativeLE(s_, P2))
    s_ = mod3(-s_);
  if (!Ns_D_is_sq)
    s = s_;
  if (!Ns_D_is_sq)
    c = r;
  const Nt = mod3(c * (r - _1n5) * D_MINUS_ONE_SQ - D);
  const s2 = s * s;
  const W0 = mod3((s + s) * D);
  const W1 = mod3(Nt * SQRT_AD_MINUS_ONE);
  const W2 = mod3(_1n5 - s2);
  const W3 = mod3(_1n5 + s2);
  return new ed25519_Point(mod3(W0 * W3), mod3(W2 * W1), mod3(W1 * W3), mod3(W0 * W2));
}
var _RistrettoPoint = class __RistrettoPoint extends PrimeEdwardsPoint {
  // Do NOT change syntax: the following gymnastics is done,
  // because typescript strips comments, which makes bundlers disable tree-shaking.
  // prettier-ignore
  static BASE = /* @__PURE__ */ (() => new __RistrettoPoint(ed25519_Point.BASE))();
  // prettier-ignore
  static ZERO = /* @__PURE__ */ (() => new __RistrettoPoint(ed25519_Point.ZERO))();
  // prettier-ignore
  static Fp = /* @__PURE__ */ (() => Fp)();
  // prettier-ignore
  static Fn = /* @__PURE__ */ (() => Fn)();
  constructor(ep) {
    super(ep);
  }
  /**
   * Create one Ristretto255 point from affine Edwards coordinates.
   * This wraps the internal Edwards representative directly and is not a
   * canonical ristretto255 decoding path.
   * Use `toBytes()` / `fromBytes()` if canonical ristretto255 bytes matter.
   */
  static fromAffine(ap) {
    return new __RistrettoPoint(ed25519_Point.fromAffine(ap));
  }
  assertSame(other) {
    if (!(other instanceof __RistrettoPoint))
      throw new Error("RistrettoPoint expected");
  }
  init(ep) {
    return new __RistrettoPoint(ep);
  }
  static fromBytes(bytes6) {
    abytes(bytes6, 32);
    const { a, d } = ed25519_CURVE;
    const P2 = ed25519_CURVE_p;
    const mod3 = (n) => Fp.create(n);
    const s = bytes255ToNumberLE(bytes6);
    if (!equalBytes2(Fp.toBytes(s), bytes6) || isNegativeLE(s, P2))
      throw new Error("invalid ristretto255 encoding 1");
    const s2 = mod3(s * s);
    const u1 = mod3(_1n5 + a * s2);
    const u2 = mod3(_1n5 - a * s2);
    const u1_2 = mod3(u1 * u1);
    const u2_2 = mod3(u2 * u2);
    const v = mod3(a * d * u1_2 - u2_2);
    const { isValid, value: I } = invertSqrt(mod3(v * u2_2));
    const Dx = mod3(I * u2);
    const Dy = mod3(I * Dx * v);
    let x = mod3((s + s) * Dx);
    if (isNegativeLE(x, P2))
      x = mod3(-x);
    const y = mod3(u1 * Dy);
    const t = mod3(x * y);
    if (!isValid || isNegativeLE(t, P2) || y === _0n5)
      throw new Error("invalid ristretto255 encoding 2");
    return new __RistrettoPoint(new ed25519_Point(x, y, _1n5, t));
  }
  /**
   * Converts ristretto-encoded string to ristretto point.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-decode).
   * @param hex - Ristretto-encoded 32 bytes. Not every 32-byte string is valid ristretto encoding
   */
  static fromHex(hex11) {
    return __RistrettoPoint.fromBytes(hexToBytes(hex11));
  }
  /**
   * Encodes ristretto point to Uint8Array.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-encode).
   */
  toBytes() {
    let { X, Y, Z, T } = this.ep;
    const P2 = ed25519_CURVE_p;
    const mod3 = (n) => Fp.create(n);
    const u1 = mod3(mod3(Z + Y) * mod3(Z - Y));
    const u2 = mod3(X * Y);
    const u2sq = mod3(u2 * u2);
    const { value: invsqrt } = invertSqrt(mod3(u1 * u2sq));
    const D1 = mod3(invsqrt * u1);
    const D2 = mod3(invsqrt * u2);
    const zInv = mod3(D1 * D2 * T);
    let D;
    if (isNegativeLE(T * zInv, P2)) {
      let _x = mod3(Y * SQRT_M1);
      let _y = mod3(X * SQRT_M1);
      X = _x;
      Y = _y;
      D = mod3(D1 * INVSQRT_A_MINUS_D);
    } else {
      D = D2;
    }
    if (isNegativeLE(X * zInv, P2))
      Y = mod3(-Y);
    let s = mod3((Z - Y) * D);
    if (isNegativeLE(s, P2))
      s = mod3(-s);
    return Fp.toBytes(s);
  }
  /**
   * Compares two Ristretto points.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-equals).
   */
  equals(other) {
    this.assertSame(other);
    const { X: X1, Y: Y1 } = this.ep;
    const { X: X2, Y: Y2 } = other.ep;
    const mod3 = (n) => Fp.create(n);
    const one = mod3(X1 * Y2) === mod3(Y1 * X2);
    const two = mod3(Y1 * Y2) === mod3(X1 * X2);
    return one || two;
  }
  is0() {
    return this.equals(__RistrettoPoint.ZERO);
  }
};
Object.freeze(_RistrettoPoint.BASE);
Object.freeze(_RistrettoPoint.ZERO);
Object.freeze(_RistrettoPoint.prototype);
Object.freeze(_RistrettoPoint);
var ristretto255 = /* @__PURE__ */ Object.freeze({ Point: _RistrettoPoint });
var ristretto255_hasher = Object.freeze({
  Point: _RistrettoPoint,
  /**
  * Spec: https://www.rfc-editor.org/rfc/rfc9380.html#name-hashing-to-ristretto255. Caveats:
  * * There are no test vectors
  * * encodeToCurve / mapToCurve is undefined
  * * mapToCurve would be `calcElligatorRistrettoMap(scalars[0])`, not ristretto255_map!
  * * hashToScalar is undefined too, so we just use OPRF implementation
  * * We cannot re-use 'createHasher', because ristretto255_map is different algorithm/RFC
    (os2ip -> bytes255ToNumberLE)
  * * mapToCurve == calcElligatorRistrettoMap, hashToCurve == ristretto255_map
  * * hashToScalar is undefined in RFC9380 for ristretto, so we use the OPRF
    version here. Using `bytes255ToNumblerLE` will create a different result
    if we use `bytes255ToNumberLE` as os2ip
  * * current version is closest to spec.
  */
  hashToCurve(msg, options) {
    const DST = options?.DST === void 0 ? "ristretto255_XMD:SHA-512_R255MAP_RO_" : options.DST;
    const xmd = expand_message_xmd(msg, DST, 64, sha5122);
    return ristretto255_hasher.deriveToCurve(xmd);
  },
  hashToScalar(msg, options = { DST: _DST_scalar }) {
    const xmd = expand_message_xmd(msg, options.DST, 64, sha5122);
    return Fn.create(bytesToNumberLE(xmd));
  },
  /**
   * HashToCurve-like construction based on RFC 9496 (Element Derivation).
   * Converts 64 uniform random bytes into a curve point.
   *
   * WARNING: This represents an older hash-to-curve construction from before
   * RFC 9380 was finalized.
   * It was later reused as a component in the newer
   * `hash_to_ristretto255` function defined in RFC 9380.
   */
  deriveToCurve(bytes6) {
    abytes(bytes6, 64);
    const r1 = bytes255ToNumberLE(bytes6.subarray(0, 32));
    const R1 = calcElligatorRistrettoMap(r1);
    const r2 = bytes255ToNumberLE(bytes6.subarray(32, 64));
    const R2 = calcElligatorRistrettoMap(r2);
    return new _RistrettoPoint(R1.add(R2));
  }
});

// node_modules/@noble/hashes/hkdf.js
function extract(hash3, ikm, salt) {
  ahash(hash3);
  if (salt === void 0)
    salt = new Uint8Array(hash3.outputLen);
  return hmac(hash3, salt, ikm);
}
var HKDF_COUNTER = /* @__PURE__ */ Uint8Array.of(0);
var EMPTY_BUFFER = /* @__PURE__ */ Uint8Array.of();
function expand(hash3, prk, info, length = 32) {
  ahash(hash3);
  anumber(length, "length");
  abytes(prk, void 0, "prk");
  const olen = hash3.outputLen;
  if (prk.length < olen)
    throw new Error('"prk" must be at least HashLen octets');
  if (length > 255 * olen)
    throw new Error("Length must be <= 255*HashLen");
  const blocks = Math.ceil(length / olen);
  if (info === void 0)
    info = EMPTY_BUFFER;
  else
    abytes(info, void 0, "info");
  const okm = new Uint8Array(blocks * olen);
  const HMAC = hmac.create(hash3, prk);
  const HMACTmp = HMAC._cloneInto();
  const T = new Uint8Array(HMAC.outputLen);
  for (let counter = 0; counter < blocks; counter++) {
    HKDF_COUNTER[0] = counter + 1;
    HMACTmp.update(counter === 0 ? EMPTY_BUFFER : T).update(info).update(HKDF_COUNTER).digestInto(T);
    okm.set(T, olen * counter);
    HMAC._cloneInto(HMACTmp);
  }
  HMAC.destroy();
  HMACTmp.destroy();
  clean(T, HKDF_COUNTER);
  return okm.slice(0, length);
}

// node_modules/@noble/ciphers/aes.js
var BLOCK_SIZE = 16;
var BLOCK_SIZE32 = 4;
var EMPTY_BLOCK = /* @__PURE__ */ new Uint8Array(BLOCK_SIZE);
var ONE_BLOCK = /* @__PURE__ */ Uint8Array.from([
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  1
]);
var POLY = 283;
function validateKeyLength(key) {
  if (![16, 24, 32].includes(key.length))
    throw new Error('"aes key" expected Uint8Array of length 16/24/32, got length=' + key.length);
}
function mul22(n) {
  return n << 1 ^ POLY & -(n >> 7);
}
function mul3(a, b) {
  let res = 0;
  for (; b > 0; b >>= 1) {
    res ^= a & -(b & 1);
    a = mul22(a);
  }
  return res;
}
var incBytes = (data, isLE3, carry = 1) => {
  if (!Number.isSafeInteger(carry) || carry > 4294967040)
    throw new Error("incBytes: wrong carry " + carry);
  abytes2(data);
  for (let i = 0; i < data.length; i++) {
    const pos = !isLE3 ? data.length - 1 - i : i;
    carry = carry + (data[pos] & 255) | 0;
    data[pos] = carry & 255;
    carry >>>= 8;
  }
};
var sbox = /* @__PURE__ */ (() => {
  const t = new Uint8Array(256);
  for (let i = 0, x = 1; i < 256; i++, x ^= mul22(x))
    t[i] = x;
  const box = new Uint8Array(256);
  box[0] = 99;
  for (let i = 0; i < 255; i++) {
    let x = t[255 - i];
    x |= x << 8;
    box[t[i]] = (x ^ x >> 4 ^ x >> 5 ^ x >> 6 ^ x >> 7 ^ 99) & 255;
  }
  clean2(t);
  return box;
})();
var invSbox = /* @__PURE__ */ sbox.map((_, j) => sbox.indexOf(j));
var rotr32_8 = (n) => n << 24 | n >>> 8;
var rotl32_8 = (n) => n << 8 | n >>> 24;
function genTtable(sbox2, fn) {
  if (sbox2.length !== 256)
    throw new Error("Wrong sbox length");
  const T0 = new Uint32Array(256).map((_, j) => fn(sbox2[j]));
  const T1 = T0.map(rotl32_8);
  const T2 = T1.map(rotl32_8);
  const T3 = T2.map(rotl32_8);
  const T01 = new Uint32Array(256 * 256);
  const T23 = new Uint32Array(256 * 256);
  const sbox22 = new Uint16Array(256 * 256);
  for (let i = 0; i < 256; i++) {
    for (let j = 0; j < 256; j++) {
      const idx = i * 256 + j;
      T01[idx] = T0[i] ^ T1[j];
      T23[idx] = T2[i] ^ T3[j];
      sbox22[idx] = sbox2[i] << 8 | sbox2[j];
    }
  }
  return { sbox: sbox2, sbox2: sbox22, T0, T1, T2, T3, T01, T23 };
}
var tableEncoding = /* @__PURE__ */ genTtable(sbox, (s) => mul3(s, 3) << 24 | s << 16 | s << 8 | mul3(s, 2));
var tableDecoding = /* @__PURE__ */ genTtable(invSbox, (s) => mul3(s, 11) << 24 | mul3(s, 13) << 16 | mul3(s, 9) << 8 | mul3(s, 14));
var xPowers = /* @__PURE__ */ (() => {
  const p = new Uint8Array(16);
  for (let i = 0, x = 1; i < 16; i++, x = mul22(x))
    p[i] = x;
  return p;
})();
function expandKeyLE(key) {
  abytes2(key);
  const len = key.length;
  validateKeyLength(key);
  const { sbox2 } = tableEncoding;
  const toClean = [];
  if (!isLE2 || !isAligned32(key))
    toClean.push(key = copyBytes(key));
  const k32 = swap32IfBE2(u322(key));
  const Nk = k32.length;
  const subByte = (n) => applySbox(sbox2, n, n, n, n);
  const xk = new Uint32Array(len + 28);
  xk.set(k32);
  for (let i = Nk; i < xk.length; i++) {
    let t = xk[i - 1];
    if (i % Nk === 0)
      t = subByte(rotr32_8(t)) ^ xPowers[i / Nk - 1];
    else if (Nk > 6 && i % Nk === 4)
      t = subByte(t);
    xk[i] = xk[i - Nk] ^ t;
  }
  clean2(...toClean);
  return xk;
}
function expandKeyDecLE(key) {
  const encKey = expandKeyLE(key);
  const xk = encKey.slice();
  const Nk = encKey.length;
  const { sbox2 } = tableEncoding;
  const { T0, T1, T2, T3 } = tableDecoding;
  for (let i = 0; i < Nk; i += 4) {
    for (let j = 0; j < 4; j++)
      xk[i + j] = encKey[Nk - i - 4 + j];
  }
  clean2(encKey);
  for (let i = 4; i < Nk - 4; i++) {
    const x = xk[i];
    const w = applySbox(sbox2, x, x, x, x);
    xk[i] = T0[w & 255] ^ T1[w >>> 8 & 255] ^ T2[w >>> 16 & 255] ^ T3[w >>> 24];
  }
  return xk;
}
function apply0123(T01, T23, s0, s1, s2, s3) {
  return T01[s0 << 8 & 65280 | s1 >>> 8 & 255] ^ T23[s2 >>> 8 & 65280 | s3 >>> 24 & 255];
}
function applySbox(sbox2, s0, s1, s2, s3) {
  return sbox2[s0 & 255 | s1 & 65280] | sbox2[s2 >>> 16 & 255 | s3 >>> 16 & 65280] << 16;
}
function encrypt(xk, s0, s1, s2, s3) {
  const { sbox2, T01, T23 } = tableEncoding;
  let k = 0;
  s0 ^= xk[k++], s1 ^= xk[k++], s2 ^= xk[k++], s3 ^= xk[k++];
  const rounds = xk.length / 4 - 2;
  for (let i = 0; i < rounds; i++) {
    const t02 = xk[k++] ^ apply0123(T01, T23, s0, s1, s2, s3);
    const t12 = xk[k++] ^ apply0123(T01, T23, s1, s2, s3, s0);
    const t22 = xk[k++] ^ apply0123(T01, T23, s2, s3, s0, s1);
    const t32 = xk[k++] ^ apply0123(T01, T23, s3, s0, s1, s2);
    s0 = t02, s1 = t12, s2 = t22, s3 = t32;
  }
  const t0 = xk[k++] ^ applySbox(sbox2, s0, s1, s2, s3);
  const t1 = xk[k++] ^ applySbox(sbox2, s1, s2, s3, s0);
  const t2 = xk[k++] ^ applySbox(sbox2, s2, s3, s0, s1);
  const t3 = xk[k++] ^ applySbox(sbox2, s3, s0, s1, s2);
  return { s0: t0, s1: t1, s2: t2, s3: t3 };
}
function decrypt(xk, s0, s1, s2, s3) {
  const { sbox2, T01, T23 } = tableDecoding;
  let k = 0;
  s0 ^= xk[k++], s1 ^= xk[k++], s2 ^= xk[k++], s3 ^= xk[k++];
  const rounds = xk.length / 4 - 2;
  for (let i = 0; i < rounds; i++) {
    const t02 = xk[k++] ^ apply0123(T01, T23, s0, s3, s2, s1);
    const t12 = xk[k++] ^ apply0123(T01, T23, s1, s0, s3, s2);
    const t22 = xk[k++] ^ apply0123(T01, T23, s2, s1, s0, s3);
    const t32 = xk[k++] ^ apply0123(T01, T23, s3, s2, s1, s0);
    s0 = t02, s1 = t12, s2 = t22, s3 = t32;
  }
  const t0 = xk[k++] ^ applySbox(sbox2, s0, s3, s2, s1);
  const t1 = xk[k++] ^ applySbox(sbox2, s1, s0, s3, s2);
  const t2 = xk[k++] ^ applySbox(sbox2, s2, s1, s0, s3);
  const t3 = xk[k++] ^ applySbox(sbox2, s3, s2, s1, s0);
  return { s0: t0, s1: t1, s2: t2, s3: t3 };
}
function ctrCounter(xk, nonce, src, dst) {
  abytes2(nonce, BLOCK_SIZE, "nonce");
  abytes2(src);
  const srcLen = src.length;
  dst = getOutput(srcLen, dst);
  complexOverlapBytes(src, dst);
  const ctr = nonce;
  const c32 = u322(ctr);
  const src32 = u322(src);
  const dst32 = u322(dst);
  let { s0, s1, s2, s3 } = encrypt(xk, swap8IfBE2(c32[0]), swap8IfBE2(c32[1]), swap8IfBE2(c32[2]), swap8IfBE2(c32[3]));
  for (let i = 0; i + 4 <= src32.length; i += 4) {
    dst32[i + 0] = src32[i + 0] ^ swap8IfBE2(s0);
    dst32[i + 1] = src32[i + 1] ^ swap8IfBE2(s1);
    dst32[i + 2] = src32[i + 2] ^ swap8IfBE2(s2);
    dst32[i + 3] = src32[i + 3] ^ swap8IfBE2(s3);
    incBytes(ctr, false, 1);
    ({ s0, s1, s2, s3 } = encrypt(xk, swap8IfBE2(c32[0]), swap8IfBE2(c32[1]), swap8IfBE2(c32[2]), swap8IfBE2(c32[3])));
  }
  const start = BLOCK_SIZE * Math.floor(src32.length / BLOCK_SIZE32);
  if (start < srcLen) {
    const b32 = new Uint32Array([s0, s1, s2, s3]);
    swap32IfBE2(b32);
    const buf = u82(b32);
    for (let i = start, pos = 0; i < srcLen; i++, pos++)
      dst[i] = src[i] ^ buf[pos];
    clean2(b32);
  }
  return dst;
}
function ctr32(xk, isLE3, nonce, src, dst) {
  abytes2(nonce, BLOCK_SIZE, "nonce");
  abytes2(src);
  dst = getOutput(src.length, dst);
  const ctr = nonce;
  const c32 = u322(ctr);
  const view = createView2(ctr);
  const src32 = u322(src);
  const dst32 = u322(dst);
  const ctrPos = isLE3 ? 0 : 12;
  const srcLen = src.length;
  let ctrNum = view.getUint32(ctrPos, isLE3);
  let { s0, s1, s2, s3 } = encrypt(xk, swap8IfBE2(c32[0]), swap8IfBE2(c32[1]), swap8IfBE2(c32[2]), swap8IfBE2(c32[3]));
  for (let i = 0; i + 4 <= src32.length; i += 4) {
    dst32[i + 0] = src32[i + 0] ^ swap8IfBE2(s0);
    dst32[i + 1] = src32[i + 1] ^ swap8IfBE2(s1);
    dst32[i + 2] = src32[i + 2] ^ swap8IfBE2(s2);
    dst32[i + 3] = src32[i + 3] ^ swap8IfBE2(s3);
    ctrNum = ctrNum + 1 >>> 0;
    view.setUint32(ctrPos, ctrNum, isLE3);
    ({ s0, s1, s2, s3 } = encrypt(xk, swap8IfBE2(c32[0]), swap8IfBE2(c32[1]), swap8IfBE2(c32[2]), swap8IfBE2(c32[3])));
  }
  const start = BLOCK_SIZE * Math.floor(src32.length / BLOCK_SIZE32);
  if (start < srcLen) {
    const b32 = new Uint32Array([s0, s1, s2, s3]);
    swap32IfBE2(b32);
    const buf = u82(b32);
    for (let i = start, pos = 0; i < srcLen; i++, pos++)
      dst[i] = src[i] ^ buf[pos];
    clean2(b32);
  }
  return dst;
}
function isBytes32(a) {
  return a instanceof Uint32Array || ArrayBuffer.isView(a) && a.constructor.name === "Uint32Array";
}
function encryptBlock(xk, block2) {
  abytes2(block2, 16, "block");
  if (!isBytes32(xk))
    throw new Error("_encryptBlock accepts result of expandKeyLE");
  const b32 = u322(block2);
  swap32IfBE2(b32);
  let { s0, s1, s2, s3 } = encrypt(xk, b32[0], b32[1], b32[2], b32[3]);
  b32[0] = s0, b32[1] = s1, b32[2] = s2, b32[3] = s3;
  swap32IfBE2(b32);
  return block2;
}
function decryptBlock(xk, block2) {
  abytes2(block2, 16, "block");
  if (!isBytes32(xk))
    throw new Error("_decryptBlock accepts result of expandKeyLE");
  const b32 = u322(block2);
  swap32IfBE2(b32);
  let { s0, s1, s2, s3 } = decrypt(xk, b32[0], b32[1], b32[2], b32[3]);
  b32[0] = s0, b32[1] = s1, b32[2] = s2, b32[3] = s3;
  swap32IfBE2(b32);
  return block2;
}
function dbl(block2) {
  let carry = 0;
  for (let i = BLOCK_SIZE - 1; i >= 0; i--) {
    const newCarry = (block2[i] & 128) >>> 7;
    block2[i] = block2[i] << 1 | carry;
    carry = newCarry;
  }
  if (carry) {
    block2[BLOCK_SIZE - 1] ^= 135;
  }
  return block2;
}
function xorBlock(a, b) {
  if (a.length !== b.length)
    throw new Error("xorBlock: blocks must have same length");
  for (let i = 0; i < a.length; i++) {
    a[i] = a[i] ^ b[i];
  }
  return a;
}
function xorend(a, b) {
  if (b.length > a.length) {
    throw new Error("xorend: len(B) must be less than or equal to len(A)");
  }
  const offset = a.length - b.length;
  for (let i = 0; i < b.length; i++) {
    a[offset + i] = a[offset + i] ^ b[i];
  }
  return a;
}
var _CMAC = class {
  blockLen = BLOCK_SIZE;
  outputLen = BLOCK_SIZE;
  // CMAC can only decide between `K1` and `K2` once the true final block is known,
  // so updates process older blocks eagerly but keep one pending block buffered.
  buffer;
  pos;
  finished;
  destroyed;
  k1;
  k2;
  x;
  xk;
  constructor(key) {
    abytes2(key);
    validateKeyLength(key);
    this.xk = expandKeyLE(key);
    this.buffer = new Uint8Array(BLOCK_SIZE);
    this.pos = 0;
    this.finished = false;
    this.destroyed = false;
    this.x = new Uint8Array(BLOCK_SIZE);
    const L2 = new Uint8Array(BLOCK_SIZE);
    encryptBlock(this.xk, L2);
    this.k1 = dbl(L2);
    this.k2 = dbl(new Uint8Array(this.k1));
  }
  process(data) {
    xorBlock(this.x, data);
    encryptBlock(this.xk, this.x);
  }
  update(data) {
    if (this.destroyed)
      throw new Error("Hash instance has been destroyed");
    if (this.finished)
      throw new Error("Hash#digest() has already been called");
    abytes2(data);
    let pos = 0;
    if (this.pos) {
      const take = Math.min(BLOCK_SIZE - this.pos, data.length);
      this.buffer.set(data.subarray(0, take), this.pos);
      this.pos += take;
      pos = take;
      if (this.pos === BLOCK_SIZE && pos < data.length) {
        this.process(this.buffer);
        this.pos = 0;
      }
    }
    while (pos + BLOCK_SIZE < data.length) {
      this.process(data.subarray(pos, pos + BLOCK_SIZE));
      pos += BLOCK_SIZE;
    }
    if (pos < data.length) {
      this.buffer.set(data.subarray(pos), 0);
      this.pos = data.length - pos;
    }
    return this;
  }
  // See {@link https://www.rfc-editor.org/rfc/rfc4493.html#section-2.4 | RFC 4493 Section 2.4}.
  digestInto(out) {
    if (this.destroyed)
      throw new Error("Hash instance has been destroyed");
    if (this.finished)
      throw new Error("Hash#digest() has already been called");
    aoutput2(out, this, true);
    this.finished = true;
    const view = out.subarray(0, this.outputLen);
    let last = new Uint8Array(BLOCK_SIZE);
    if (this.pos === BLOCK_SIZE) {
      last.set(this.buffer);
      xorBlock(last, this.k1);
    } else {
      last.set(this.buffer.subarray(0, this.pos));
      last[this.pos] = 128;
      xorBlock(last, this.k2);
    }
    view.set(this.x);
    xorBlock(view, last);
    encryptBlock(this.xk, view);
    clean2(last);
  }
  digest() {
    const { buffer, outputLen } = this;
    this.digestInto(buffer);
    const res = buffer.slice(0, outputLen);
    this.destroy();
    return res;
  }
  destroy() {
    const { buffer, destroyed, x, xk, k1, k2 } = this;
    if (destroyed)
      return;
    this.destroyed = true;
    clean2(buffer, x, xk, k1, k2);
  }
};
var cmac = /* @__PURE__ */ wrapMacConstructor(16, (key) => new _CMAC(key));
function s2v(key, strings) {
  validateKeyLength(key);
  const len = strings.length;
  if (len > 127) {
    throw new Error("s2v: number of input strings must be less than or equal to 127");
  }
  if (len === 0)
    return cmac(ONE_BLOCK, key);
  let d = cmac(EMPTY_BLOCK, key);
  for (let i = 0; i < len - 1; i++) {
    dbl(d);
    const cmacResult = cmac(strings[i], key);
    xorBlock(d, cmacResult);
    clean2(cmacResult);
  }
  const s_n = strings[len - 1];
  abytes2(s_n);
  let t;
  if (s_n.byteLength >= BLOCK_SIZE) {
    t = xorend(Uint8Array.from(s_n), d);
  } else {
    const paddedSn = new Uint8Array(BLOCK_SIZE);
    paddedSn.set(s_n);
    paddedSn[s_n.length] = 128;
    t = xorBlock(dbl(d), paddedSn);
    clean2(paddedSn);
  }
  const result = cmac(t, key);
  clean2(d, t);
  return result;
}
var unsafe = /* @__PURE__ */ Object.freeze({
  expandKeyLE,
  expandKeyDecLE,
  encrypt,
  decrypt,
  encryptBlock,
  decryptBlock,
  ctrCounter,
  ctr32,
  dbl,
  xorBlock,
  xorend,
  s2v
});

// node_modules/@noble/ciphers/ff1.js
var { expandKeyLE: expandKeyLE2, encryptBlock: encryptBlock2 } = unsafe;
var BLOCK_LEN2 = 16;
function mod2(a, b) {
  const result = a % b;
  return result >= 0 ? result : b + result;
}
function NUMradix(radix3, data) {
  let res = BigInt(0);
  for (let i of data)
    res = res * BigInt(radix3) + BigInt(i);
  return res;
}
function getRound(radix3, key, tweak, x) {
  if (radix3 > 2 ** 16 - 1)
    throw new Error("invalid radix " + radix3);
  const minLen = Math.ceil(Math.log(100) / Math.log(radix3));
  const maxLen = 2 ** 32 - 1;
  if (2 > minLen || minLen > maxLen || maxLen >= 2 ** 32)
    throw new Error("Invalid radix: 2 \u2264 minlen \u2264 maxlen < 2**32");
  if (!Array.isArray(x))
    throw new Error("invalid X");
  if (x.length < minLen || x.length > maxLen)
    throw new Error("X is outside minLen..maxLen bounds");
  for (const i of x) {
    if (!Number.isSafeInteger(i) || i < 0 || i >= radix3)
      throw new Error("invalid X: digit outside radix");
  }
  const u = Math.floor(x.length / 2);
  const v = x.length - u;
  const b = Math.ceil(Math.ceil(v * Math.log2(radix3)) / 8);
  const d = 4 * Math.ceil(b / 4) + 4;
  const padding2 = mod2(-tweak.length - b - 1, 16);
  const P2 = Uint8Array.from([1, 2, 1, 0, 0, 0, 10, u, 0, 0, 0, 0, 0, 0, 0, 0]);
  const view = new DataView(P2.buffer);
  view.setUint16(4, radix3, false);
  view.setUint32(8, x.length, false);
  view.setUint32(12, tweak.length, false);
  const PQ = new Uint8Array(P2.length + tweak.length + padding2 + 1 + b);
  PQ.set(P2);
  clean2(P2);
  PQ.set(tweak, P2.length);
  const xk = expandKeyLE2(key);
  const round = (A, B, i, decrypt2 = false) => {
    PQ[PQ.length - b - 1] = i;
    if (b)
      PQ.set(numberToBytesBE(NUMradix(radix3, B), b), PQ.length - b);
    let r = new Uint8Array(16);
    for (let j = 0; j < PQ.length / BLOCK_LEN2; j++) {
      for (let i2 = 0; i2 < BLOCK_LEN2; i2++)
        r[i2] ^= PQ[j * BLOCK_LEN2 + i2];
      encryptBlock2(xk, r);
    }
    let s = Array.from(r);
    for (let j = 1; s.length < d; j++) {
      const block2 = numberToBytesBE(BigInt(j), 16);
      for (let k = 0; k < BLOCK_LEN2; k++)
        block2[k] ^= r[k];
      s.push(...Array.from(encryptBlock2(xk, block2)));
    }
    let y = bytesToNumberBE(Uint8Array.from(s.slice(0, d)));
    s.fill(0);
    if (decrypt2)
      y = -y;
    const m = i % 2 === 0 ? u : v;
    let c = mod2(NUMradix(radix3, A) + y, BigInt(radix3) ** BigInt(m));
    const C = Array(m).fill(0);
    for (let i2 = 0; i2 < m; i2++, c /= BigInt(radix3))
      C[m - 1 - i2] = Number(c % BigInt(radix3));
    A.fill(0);
    A = B;
    B = C;
    return [A, B];
  };
  const destroy = () => {
    clean2(xk, PQ);
  };
  return { u, round, destroy };
}
var EMPTY_BUF = /* @__PURE__ */ Uint8Array.of();
function FF1(radix3, key, tweak = EMPTY_BUF) {
  anumber2(radix3);
  abytes2(key);
  abytes2(tweak);
  const PQ = getRound.bind(null, radix3, key, tweak);
  return {
    encrypt(x) {
      const { u, round, destroy } = PQ(x);
      let [A, B] = [x.slice(0, u), x.slice(u)];
      for (let i = 0; i < 10; i++)
        [A, B] = round(A, B, i);
      destroy();
      const res = A.concat(B);
      A.fill(0);
      B.fill(0);
      return res;
    },
    decrypt(x) {
      const { u, round, destroy } = PQ(x);
      let [B, A] = [x.slice(0, u), x.slice(u)];
      for (let i = 9; i >= 0; i--)
        [A, B] = round(A, B, i, true);
      destroy();
      const res = B.concat(A);
      A.fill(0);
      B.fill(0);
      return res;
    }
  };
}
var binLE = {
  encode(bytes6) {
    const x = [];
    for (let i = 0; i < bytes6.length; i++) {
      for (let j = 0, tmp = bytes6[i]; j < 8; j++, tmp >>= 1)
        x.push(tmp & 1);
    }
    return x;
  },
  decode(b) {
    if (!Array.isArray(b) || b.length % 8)
      throw new Error("Invalid binary string");
    const res = new Uint8Array(b.length / 8);
    for (let i = 0, j = 0; i < res.length; i++) {
      res[i] = b[j++] | b[j++] << 1 | b[j++] << 2 | b[j++] << 3;
      res[i] |= b[j++] << 4 | b[j++] << 5 | b[j++] << 6 | b[j++] << 7;
    }
    return res;
  }
};
function BinaryFF1(key, tweak = EMPTY_BUF) {
  const ff12 = FF1(2, key, tweak);
  return {
    encrypt: (x) => binLE.decode(ff12.encrypt(binLE.encode(x))),
    decrypt: (x) => binLE.decode(ff12.decrypt(binLE.encode(x)))
  };
}

// src/c7-publication.js
var RECORD_BYTES = 230;
var utf83 = (value) => new TextEncoder().encode(value);
var demand = (condition, message2) => {
  if (!condition) throw new Error(message2);
};
function bytes(value, size, label2) {
  demand(value instanceof Uint8Array && value.length === size, `${label2} must be ${size} bytes`);
  return value;
}
function concat2(...items) {
  const result = new Uint8Array(items.reduce((n, x) => n + x.length, 0));
  let offset = 0;
  for (const item of items) {
    result.set(item, offset);
    offset += item.length;
  }
  return result;
}
function le64(value) {
  demand(typeof value === "bigint" && value >= 0n && value < 1n << 64n, "Expected unsigned 64-bit bigint");
  const result = new Uint8Array(8);
  for (let i = 0; i < 8; i++, value >>= 8n) result[i] = Number(value & 255n);
  return result;
}
var same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
function layout(form) {
  const deposit = form === "D0" || form === "D1";
  demand(deposit || /^T[1-3]$/.test(form), "Unsupported C7 publication form");
  const count = deposit ? 1 : Number(form[1]);
  return { deposit, count, recordsAt: 34 + count * 32, end: 34 + count * (32 + RECORD_BYTES) };
}
function record(value) {
  bytes(value, RECORD_BYTES, "C7 record");
  demand(value[0] === 2, "Noncanonical C7 record");
  return value;
}
function c7PublicationContext({ domain, assetId, unit, registryRoot = new Uint8Array(32) }) {
  bytes(domain, 32, "Domain");
  bytes(assetId, 32, "Asset ID");
  bytes(registryRoot, 32, "Registry root");
  decodeField(registryRoot);
  demand(typeof unit === "bigint" && Array.from({ length: 9 }, (_, i) => 10n ** BigInt(i)).includes(unit), "Invalid asset quantum");
  return poseidonBytes(concat2(utf83("NeuraiPoolCtx"), Uint8Array.of(1), domain, assetId, le64(unit), registryRoot));
}
function decodeC7Publication(form, blob) {
  bytes(blob, 4096, "C7 publication");
  const spec = layout(form);
  demand(blob[0] === 2 && blob[1] === spec.count, "C7 publication version/count mismatch");
  demand(blob.slice(spec.end).every((x) => x === 0), "Noncanonical C7 publication padding");
  const nf = spec.deposit ? null : blob.slice(2, 34);
  if (spec.deposit) demand(blob.slice(2, 34).every((x) => x === 0), "Deposit cannot carry a nullifier");
  else demand(decodeField(nf) !== 0n, "Zero nullifier");
  const cms = [], records = [];
  for (let i = 0; i < spec.count; i++) {
    const cm = blob.slice(34 + i * 32, 66 + i * 32);
    demand(decodeField(cm) !== 0n && !cms.some((other) => same(other, cm)), "Zero or duplicate commitment");
    cms.push(cm);
    records.push(record(blob.slice(spec.recordsAt + i * RECORD_BYTES, spec.recordsAt + (i + 1) * RECORD_BYTES)));
  }
  return { cms, records, nf };
}
function encodeC7Publication(form, { cms, records, nf = null }) {
  const spec = layout(form);
  demand(Array.isArray(cms) && Array.isArray(records) && cms.length === spec.count && records.length === spec.count, "Wrong note count");
  demand(spec.deposit ? nf === null : nf instanceof Uint8Array, "Wrong nullifier presence");
  const result = new Uint8Array(4096);
  result.set([2, spec.count]);
  if (!spec.deposit) result.set(bytes(nf, 32, "Nullifier"), 2);
  cms.forEach((cm, i) => result.set(bytes(cm, 32, "Commitment"), 34 + i * 32));
  records.forEach((value, i) => result.set(record(value), spec.recordsAt + i * RECORD_BYTES));
  decodeC7Publication(form, result);
  return result;
}
function c7PublicationHash(form, blob) {
  decodeC7Publication(form, blob);
  const seed = poseidonBytes(utf83("NIP045/dat"));
  return poseidonBytes(concat2(poseidonBytes(concat2(seed, blob.slice(0, 2048))), blob.slice(2048)));
}

// src/c7.js
var C7_PROFILE = "C7-XNA-TEST-v1";
var C7_DERIVATION = "NeuraiZK/v3";
var C7_RECORD_BYTES = 230;
var C7_COMPACT_RECORD_BYTES = 148;
var C7_ADDRESS_VERSION = 3;
var NOTE_BYTES = 169;
var NOTE_HEAD_BYTES = 65;
var MAX_INDEX = 2147483647;
var MAX_AMOUNT = 2100000000000000000n;
var L = 2n ** 252n + 27742317777372353535851937790883648493n;
var FR = 0x30644e72e131a029b85045b68181585d2833e84879b9709143e1f593f0000001n;
var DST_GD = "NeuraiZKv3-gd";
var NONCE = new Uint8Array(12);
var utf84 = (s) => new TextEncoder().encode(s);
var Point = ristretto255.Point;
var C7Error = class extends Error {
  constructor(reason, detail = "") {
    super(detail ? `C7 ${reason}: ${detail}` : `C7 ${reason}`);
    this.reason = reason;
  }
};
var fail2 = (reason, detail) => {
  throw new C7Error(reason, detail);
};
function concat3(...parts) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}
var hex = (b) => Array.from(b, (v) => v.toString(16).padStart(2, "0")).join("");
function unhex(text4, length, label2) {
  if (typeof text4 !== "string" || !/^(?:[0-9a-f]{2})*$/i.test(text4) || length !== void 0 && text4.length !== 2 * length) {
    throw new TypeError(`${label2} must be ${length ?? "canonical"} bytes of hex`);
  }
  return Uint8Array.from(text4.match(/../g) ?? [], (v) => parseInt(v, 16));
}
function bytes2(value, length, label2) {
  if (typeof value === "string") return unhex(value, length, label2);
  if (!(value instanceof Uint8Array) || value.length !== length) throw new TypeError(`${label2} must be ${length} bytes`);
  return value;
}
var equal = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
var isZero = (b) => b.every((v) => v === 0);
var u32le2 = (n) => Uint8Array.of(n & 255, n >>> 8 & 255, n >>> 16 & 255, n >>> 24);
var leInt = (b) => b.reduceRight((acc, v) => acc << 8n | BigInt(v), 0n);
var beInt = (b) => b.reduce((acc, v) => acc << 8n | BigInt(v), 0n);
var leBytes = (v, n) => Uint8Array.from({ length: n }, (_, i) => Number(v >> BigInt(8 * i) & 255n));
function personal(text4) {
  const out = new Uint8Array(16);
  out.set(utf84(text4));
  return out;
}
var blake = (data, label2, size) => blake2b(data, { dkLen: size, personalization: personal(label2) });
var toScalar = (wide) => leInt(wide) % L;
function index31(value, label2) {
  if (!Number.isInteger(value) || value < 0 || value > MAX_INDEX) throw new RangeError(`${label2} must be in [0, 2^31 - 1]`);
  return value;
}
function hrpFor(network) {
  const hrp = NZK_HRP[network];
  if (!hrp) throw new Error("unknown network");
  return hrp;
}
function c7XnaAssetId() {
  return sha2562(utf84("NeuraiPool/asset/XNA"));
}
function c7PoolDomain({ genesis, emission, identity }) {
  const match = /^([0-9a-f]{64}):(\d{1,10})$/.exec(emission ?? "");
  if (!match || Number(match[2]) > 4294967295) throw new TypeError('emission must be "txid:vout"');
  const name = utf84(identity ?? "");
  if (name.length < 1 || name.length > 64 || name.some((c) => c < 33 || c > 126)) throw new TypeError("invalid pool identity");
  return sha2562(concat3(
    utf84("NeuraiPoolC7/domain"),
    [1],
    unhex(genesis, 32, "genesis").reverse(),
    unhex(match[1], 32, "emission txid").reverse(),
    u32le2(Number(match[2])),
    [name.length],
    name
  ));
}
function c7Context(domain, assetId) {
  return c7PublicationContext({ domain: bytes2(domain, 32, "domain"), assetId: bytes2(assetId, 32, "assetId"), unit: 1n });
}
function c7InstanceTag(domain, assetId) {
  return sha2562(concat3(utf84("NeuraiZK/v3/instance"), bytes2(domain, 32, "domain"), bytes2(assetId, 32, "assetId"))).slice(0, 4);
}
var ff1Keys = /* @__PURE__ */ new Map();
function ff1(dk) {
  const id = hex(dk);
  if (!ff1Keys.has(id)) ff1Keys.set(id, BinaryFF1(dk));
  return ff1Keys.get(id);
}
var c7Diversifier = (dk, j) => ff1(dk).encrypt(leBytes(BigInt(j), 11));
var c7DiversifierIndex = (dk, d) => leInt(ff1(dk).decrypt(d));
function diversifyHash(d, domain, assetId) {
  const point3 = ristretto255_hasher.hashToCurve(concat3(d, domain, assetId), { DST: DST_GD });
  if (point3.equals(Point.ZERO)) fail2("diversifier-identity");
  return point3;
}
function decodePoint(encoded) {
  try {
    return Point.fromBytes(encoded);
  } catch {
    return null;
  }
}
function tagAndKey(shared, epk) {
  const input = concat3(shared, epk);
  return { vtag: blake(input, "NeuraiZKv3_vtag", 32)[0], key: blake(input, "NeuraiZKv3_KDF", 32) };
}
var esk = (rho, domain, assetId) => toScalar(blake(concat3(rho, domain, assetId), "NeuraiZKv3_esk", 64));
var noteAad = (domain, cm) => concat3(utf84("NIP043/note/CP2"), domain, cm);
var canonicalOwner = (owner) => {
  const v = beInt(owner);
  return v !== 0n && v < FR;
};
var isC7Descriptor = (value) => !!value && typeof value === "object" && typeof value.d === "string";
function checkDescriptor(descriptor2) {
  if (!isC7Descriptor(descriptor2)) throw new TypeError("C7 receiving descriptor required");
  const owner = bytes2(descriptor2.owner, 32, "owner"), pkd = bytes2(descriptor2.view_pub, 32, "pk_d");
  if (!canonicalOwner(owner)) fail2("owner-invalid");
  const point3 = decodePoint(pkd);
  if (!point3 || point3.equals(Point.ZERO)) fail2("pk_d-invalid");
  return {
    domain: bytes2(descriptor2.domain, 32, "domain"),
    assetId: bytes2(descriptor2.asset_id, 32, "asset_id"),
    owner,
    d: bytes2(descriptor2.d, 11, "diversifier"),
    pkd,
    pkdPoint: point3
  };
}
function encodeC7Address(descriptor2, network) {
  const r = checkDescriptor(descriptor2);
  return bech32mEncode(hrpFor(network), concat3([C7_ADDRESS_VERSION], r.owner, r.d, r.pkd, c7InstanceTag(r.domain, r.assetId)));
}
function decodeC7Address(address, { network, domain, assetId }) {
  let decoded;
  try {
    decoded = bech32mDecode(address);
  } catch {
    fail2("address-encoding");
  }
  if (decoded.hrp !== hrpFor(network)) fail2("address-hrp");
  const p = decoded.bytes;
  if (p.length !== 80) fail2("address-length");
  if (p[0] !== C7_ADDRESS_VERSION) fail2("address-version");
  if (!equal(p.subarray(76), c7InstanceTag(domain, assetId))) fail2("address-instance");
  const descriptor2 = {
    domain: hex(bytes2(domain, 32, "domain")),
    asset_id: hex(bytes2(assetId, 32, "assetId")),
    owner: hex(p.subarray(1, 33)),
    view_pub: hex(p.subarray(44, 76)),
    d: hex(p.subarray(33, 44))
  };
  if (!canonicalOwner(p.subarray(1, 33))) fail2("owner-invalid");
  const point3 = decodePoint(p.subarray(44, 76));
  if (!point3 || point3.equals(Point.ZERO)) fail2("pk_d-invalid");
  return descriptor2;
}
function sealC7Note({ descriptor: descriptor2, amountAtomic, rho }) {
  const r = checkDescriptor(descriptor2);
  for (let attempt = 0; attempt < 4; attempt++) {
    const seed = rho ? bytes2(rho, 32, "rho") : globalThis.crypto.getRandomValues(new Uint8Array(32));
    const note = encodeNote({ domain: r.domain, assetId: r.assetId, owner: r.owner, viewPub: r.pkd, amountAtomic, rho: seed });
    const cm = noteCommitment(note);
    const k = esk(seed, r.domain, r.assetId);
    if (k === 0n) {
      if (rho) fail2("esk-zero");
      continue;
    }
    const gd = diversifyHash(r.d, r.domain, r.assetId);
    const epk = gd.multiply(k).toBytes();
    const { vtag, key } = tagAndKey(r.pkdPoint.multiply(k).toBytes(), epk);
    const ct = chacha20poly1305(key, NONCE, noteAad(r.domain, cm)).encrypt(concat3(note, r.d));
    key.fill(0);
    return { note, cm, record: concat3([2, vtag], epk, ct) };
  }
  fail2("esk-zero");
}
var C7Account = class {
  #prk;
  #q;
  #ivk;
  #dk;
  #family;
  #account;
  #domain;
  #assetId;
  constructor(root, { family, account = 0, domain, assetId }) {
    if (!(root instanceof Uint8Array) || root.length !== 64) throw new TypeError("ZK root must be 64 bytes");
    if (!Object.hasOwn(NZK_FAMILIES, family)) throw new TypeError("family must be legacy, ecdsa or pq");
    this.#family = NZK_FAMILIES[family];
    this.#account = index31(account, "account");
    this.#domain = bytes2(domain, 32, "domain").slice();
    this.#assetId = bytes2(assetId, 32, "assetId").slice();
    this.#prk = extract(sha2562, root, utf84("NeuraiZK/v2/account"));
    this.#q = concat3([this.#family], u32le2(this.#account), this.#domain, this.#assetId);
    const seed = this.expand32("NeuraiZK/v3/ivk", this.#q);
    this.#ivk = toScalar(blake(seed, "NeuraiZKv3_ivk", 64));
    seed.fill(0);
    if (this.#ivk === 0n) fail2("ivk-zero", "derivation fails without retrying");
    this.#dk = this.expand32("NeuraiZK/v3/dk", this.#q);
  }
  get domain() {
    return this.#domain.slice();
  }
  get assetId() {
    return this.#assetId.slice();
  }
  expand32(label2, scope) {
    this.#assertOpen();
    return expand(sha2562, this.#prk, concat3(utf84(label2), scope), 32);
  }
  #assertOpen() {
    if (!this.#prk) throw new Error("C7 account is locked");
  }
  #scope(chain2, index) {
    if (chain2 !== 0 && chain2 !== 1) fail2("index-out-of-range");
    index31(index, "address index");
    return concat3([this.#family], u32le2(this.#account), u32le2(chain2), u32le2(index), this.#domain, this.#assetId);
  }
  /** spendSecret, owner and nk of one address. Callers must zero spendSecret. */
  spendKeys(chain2, index) {
    const spendSecret = this.expand32("NeuraiZK/v3/spend", this.#scope(chain2, index));
    if (isZero(spendSecret)) fail2("spend-secret-zero");
    const owner = poseidonBytes(concat3(utf84("NIP043/owner/CP1"), this.#domain, spendSecret));
    const nk = poseidonBytes(concat3(utf84("NIP043/nk/CP1"), this.#domain, spendSecret));
    return { spendSecret, owner, nk };
  }
  /** Receiving descriptor of address (chain, index). */
  descriptor(chain2, index) {
    const keys = this.spendKeys(chain2, index);
    keys.spendSecret.fill(0);
    const d = c7Diversifier(this.#dk, BigInt(chain2) * 2n ** 32n + BigInt(index));
    const pkd = diversifyHash(d, this.#domain, this.#assetId).multiply(this.#ivk);
    if (pkd.equals(Point.ZERO)) fail2("pk_d-identity");
    return {
      domain: hex(this.#domain),
      asset_id: hex(this.#assetId),
      owner: hex(keys.owner),
      view_pub: hex(pkd.toBytes()),
      d: hex(d)
    };
  }
  /** Receive-only scan (steps 1 to 8); full=true adds ownership and nullifier
   * (steps 9 and 10). Throws C7Error with the reason of the first failed step.
   * Takes a record of 230 bytes or the 148 bytes of a compact row. A compact
   * record has no authentication tag: the checks of the note (steps 5 to 8)
   * accept only the bytes its sender wrote, so the result is the same. */
  scan(record2, cm, { full = true, checkTag = true } = {}) {
    this.#assertOpen();
    const compact2 = record2 instanceof Uint8Array && record2.length === C7_COMPACT_RECORD_BYTES;
    if (!compact2) {
      if (!(record2 instanceof Uint8Array) || record2.length !== C7_RECORD_BYTES) fail2("record-length");
      if (record2[0] !== 2) fail2("record-version");
    }
    bytes2(cm, 32, "commitment");
    const at = compact2 ? 0 : 1, tag = record2[at], epk = record2.subarray(at + 1, at + 33), ct = record2.subarray(at + 33);
    const epkPoint = decodePoint(epk);
    if (!epkPoint) fail2("epk-invalid");
    if (epkPoint.equals(Point.ZERO)) fail2("epk-identity");
    const { vtag, key } = tagAndKey(epkPoint.multiply(this.#ivk).toBytes(), epk);
    if (checkTag && vtag !== tag) {
      key.fill(0);
      fail2("vtag-mismatch");
    }
    let plain;
    try {
      if (compact2) {
        const skip = NOTE_HEAD_BYTES % 64, padded = new Uint8Array(skip + ct.length);
        padded.set(ct, skip);
        const tail = chacha20(key, NONCE, padded, void 0, 1 + Math.floor(NOTE_HEAD_BYTES / 64)).subarray(skip);
        plain = concat3([1], this.#domain, this.#assetId, tail);
      } else plain = chacha20poly1305(key, NONCE, noteAad(this.#domain, cm)).decrypt(ct);
    } catch {
      fail2("aead-failed");
    } finally {
      key.fill(0);
    }
    const note = plain.slice(0, NOTE_BYTES), d = plain.slice(NOTE_BYTES);
    if (note[0] !== 1) fail2("note-malformed");
    if (!equal(note.subarray(1, 33), this.#domain) || !equal(note.subarray(33, 65), this.#assetId)) fail2("note-instance");
    let decoded;
    try {
      decoded = decodeNote(note);
    } catch {
      fail2("note-malformed");
    }
    if (!canonicalOwner(decoded.owner) || decoded.amountAtomic < 1n || decoded.amountAtomic > MAX_AMOUNT) fail2("note-malformed");
    const j = c7DiversifierIndex(this.#dk, d), chain2 = j >> 32n, index = j & 0xffffffffn;
    if (chain2 > 1n || index > BigInt(MAX_INDEX)) fail2("index-out-of-range");
    const gd = diversifyHash(d, this.#domain, this.#assetId);
    if (!equal(gd.multiply(this.#ivk).toBytes(), decoded.viewPub)) fail2("pk_d-mismatch");
    const k = esk(decoded.rho, this.#domain, this.#assetId);
    if (k === 0n || !equal(gd.multiply(k).toBytes(), epk)) fail2("epk-mismatch");
    if (!equal(noteCommitment(note), cm)) fail2("cm-mismatch");
    const found = {
      status: "received",
      ownership: "unverified",
      chain: Number(chain2),
      index: Number(index),
      amountAtomic: decoded.amountAtomic,
      note,
      d,
      cm: cm.slice()
    };
    if (!full) return found;
    const keys = this.spendKeys(found.chain, found.index);
    try {
      if (!equal(keys.owner, decoded.owner)) fail2("owner-mismatch");
      const nf = poseidonBytes(concat3(utf84("NIP043/nf/CP1"), this.#domain, keys.nk, decoded.rho, cm));
      return { ...found, status: "owned", ownership: "verified", nf };
    } finally {
      keys.spendSecret.fill(0);
    }
  }
  /** The incoming view key (ivk, 32 bytes little endian): with it, c7ViewTagMatches tells which records may be this
   * account's. It finds and reads the notes paid to the account and cannot spend them: give it only to threads of
   * this application. */
  incomingViewKey() {
    this.#assertOpen();
    return leBytes(this.#ivk, 32);
  }
  lock() {
    this.#prk?.fill(0);
    this.#dk?.fill(0);
    this.#prk = null;
    this.#dk = null;
    this.#ivk = 0n;
  }
};
function c7ViewTagMatches(viewKey, records, count) {
  const ivk = leInt(bytes2(viewKey, 32, "incoming view key"));
  if (ivk === 0n || ivk >= L) throw new TypeError("incoming view key");
  if (!(records instanceof Uint8Array) || !Number.isSafeInteger(count) || count < 0 || records.length < count * C7_COMPACT_RECORD_BYTES) throw new TypeError("compact records");
  const places = [];
  for (let i = 0; i < count; i++) {
    const at = i * C7_COMPACT_RECORD_BYTES, epk = records.subarray(at + 1, at + 33), point3 = decodePoint(epk);
    if (!point3 || point3.equals(Point.ZERO)) continue;
    if (blake(concat3(point3.multiply(ivk).toBytes(), epk), "NeuraiZKv3_vtag", 32)[0] === records[at]) places.push(i);
  }
  return places;
}
function c7CompactRecord(record2) {
  if (!(record2 instanceof Uint8Array) || record2.length !== C7_RECORD_BYTES) fail2("record-length");
  if (record2[0] !== 2) fail2("record-version");
  return concat3(record2.subarray(1, 34), record2.subarray(34 + NOTE_HEAD_BYTES, C7_RECORD_BYTES - 16));
}

// src/checkpoint-crypto.js
var encoder = new TextEncoder();
var decoder2 = new TextDecoder("utf-8", { fatal: true });
var AAD = encoder.encode("Neurai/privacy/scan-checkpoint/v1");
var MAX_BYTES = 32 * 1024 * 1024;
var hex2 = (bytes6) => Array.from(bytes6, (byte) => byte.toString(16).padStart(2, "0")).join("");
function unhex2(value) {
  if (typeof value !== "string" || !/^(?:[0-9a-f]{2})+$/i.test(value)) throw new Error("Invalid scan checkpoint");
  return Uint8Array.from(value.match(/../g), (pair) => parseInt(pair, 16));
}
function sealScanCheckpoint(checkpoint, key) {
  if (!globalThis.crypto?.getRandomValues) throw new Error("Secure randomness is required");
  const plaintext = encoder.encode(JSON.stringify(checkpoint));
  if (plaintext.length > MAX_BYTES) throw new RangeError("Scan checkpoint is too large");
  const nonce = globalThis.crypto.getRandomValues(new Uint8Array(12));
  try {
    return JSON.stringify({ version: 1, nonce: hex2(nonce), ciphertext: hex2(chacha20poly1305(key, nonce, AAD).encrypt(plaintext)) });
  } finally {
    plaintext.fill(0);
  }
}
function openScanCheckpoint(encoded, key) {
  if (typeof encoded !== "string" || encoded.length > (MAX_BYTES + 16) * 2 + 100) throw new Error("Invalid scan checkpoint");
  const envelope = JSON.parse(encoded);
  if (envelope?.version !== 1) throw new Error("Unsupported scan checkpoint");
  const nonce = unhex2(envelope.nonce);
  const ciphertext = unhex2(envelope.ciphertext);
  if (nonce.length !== 12 || ciphertext.length < 16 || ciphertext.length > MAX_BYTES + 16) throw new Error("Invalid scan checkpoint");
  const plaintext = chacha20poly1305(key, nonce, AAD).decrypt(ciphertext);
  try {
    return JSON.parse(decoder2.decode(plaintext));
  } finally {
    plaintext.fill(0);
  }
}

// src/c7-wallet.js
var CHAIN_RECEIVING = 0;
var CHAIN_CHANGE = 1;
var MAX_INDEX2 = 2147483647;
var utf85 = (s) => new TextEncoder().encode(s);
var hex3 = (b) => Array.from(b, (v) => v.toString(16).padStart(2, "0")).join("");
function index312(value, label2) {
  if (!Number.isInteger(value) || value < 0 || value > MAX_INDEX2) throw new RangeError(`${label2} must be in [0, 2^31 - 1]`);
  return value;
}
function concat4(...parts) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}
var u32le3 = (n) => Uint8Array.of(n & 255, n >>> 8 & 255, n >>> 16 & 255, n >>> 24);
function bytes322(value, label2) {
  const out = typeof value === "string" && /^[0-9a-f]{64}$/i.test(value) ? Uint8Array.from(value.match(/../g), (v) => parseInt(v, 16)) : value;
  if (!(out instanceof Uint8Array) || out.length !== 32) throw new TypeError(`${label2} must be 32 bytes`);
  return out;
}
var C7WalletIdentity = class _C7WalletIdentity {
  #account;
  #family;
  #accountIndex;
  #network;
  #scope;
  #storageId;
  #fingerprint;
  #issued = 0;
  #used = /* @__PURE__ */ new Set();
  #maxUsed = -1;
  constructor(root, { family, account = 0, domain, assetId, network, issued }) {
    if (!NZK_HRP[network]) throw new Error("unknown network");
    this.#family = family;
    this.#accountIndex = index312(account, "account");
    this.#network = network;
    this.#account = new C7Account(root, { family, account, domain: bytes322(domain, "domain"), assetId: bytes322(assetId, "assetId") });
    this.#scope = concat4([NZK_FAMILIES[family]], u32le3(account), this.#account.domain, this.#account.assetId);
    this.#storageId = hex3(sha2562(this.#account.expand32("NeuraiZK/v3/storage", this.#scope)));
    this.#fingerprint = hex3(sha2562(this.#account.expand32("NeuraiZK/v3/fingerprint", this.#scope)).subarray(0, 4));
    if (issued !== void 0) this.setIssued(issued);
  }
  static async fromMnemonic({ mnemonic, passphrase = "", zkPassphrase = "", ...options }) {
    const seed = await walletSeedFromMnemonic(mnemonic, passphrase);
    try {
      return await _C7WalletIdentity.fromSeed({ seed, zkPassphrase, ...options });
    } finally {
      seed.fill(0);
    }
  }
  static async fromSeed({ seed, zkPassphrase = "", ...options }) {
    const root = await deriveZkRoot(seed, zkPassphrase);
    try {
      return new _C7WalletIdentity(root, options);
    } finally {
      root.fill(0);
    }
  }
  /** For callers that already derived R, such as tests. */
  static fromRoot({ root, ...options }) {
    return new _C7WalletIdentity(root, options);
  }
  get generation() {
    return "c7";
  }
  get derivation() {
    return C7_DERIVATION;
  }
  get family() {
    return this.#family;
  }
  get account() {
    return this.#accountIndex;
  }
  get network() {
    return this.#network;
  }
  get storageId() {
    return this.#storageId;
  }
  get fingerprint() {
    return this.#fingerprint;
  }
  /** Kept for interface compatibility: C7 recovery has no address window. */
  get gap() {
    return NZK_DEFAULT_GAP;
  }
  get issued() {
    return this.#issued;
  }
  get maxUsed() {
    return this.#maxUsed;
  }
  get usedIndexes() {
    return [...this.#used].sort((a, b) => a - b);
  }
  setGap() {
  }
  setIssued(index) {
    this.#issued = index312(index, "issued index");
  }
  descriptorAt(chain2, index) {
    return this.#account.descriptor(chain2, index312(index, "address index"));
  }
  addressAt(chain2, index) {
    return encodeC7Address(this.descriptorAt(chain2, index), this.#network);
  }
  /** First receiving index after the highest used one, or the last one handed out if later. */
  currentIndex() {
    return Math.max(this.#maxUsed + 1, this.#issued);
  }
  recipient() {
    return this.descriptorAt(CHAIN_RECEIVING, this.currentIndex());
  }
  /** Descriptor for the wallet's own notes: deposits, change and self-assignments. */
  selfRecipient() {
    return this.descriptorAt(CHAIN_CHANGE, 0);
  }
  /** Hand out the next receiving address. Recovery does not depend on a gap, so
   * this only keeps the receiving index moving forward. */
  issueNext() {
    const next = this.currentIndex() + 1;
    this.#issued = index312(next, "issued index");
    return next;
  }
  /** The incoming view key of this account, for view tag matching in other threads (c7ViewTagMatches). */
  incomingViewKey() {
    return this.#account.incomingViewKey();
  }
  /** Finds this account's notes among published records with the full scanner
   * (ownership checked, nullifier computed). Order of records does not matter. */
  scanRecords(entries, knownAddresses = []) {
    for (const address of knownAddresses) {
      if (address?.chain === CHAIN_RECEIVING) this.#markUsed(address.index);
    }
    const found = [];
    entries.forEach((entry, position) => {
      const owned = this.openRecord(entry.record, entry.cm);
      if (!owned) return;
      found.push({ position, owned, address: owned.address });
      if (owned.address.chain === CHAIN_RECEIVING) this.#markUsed(owned.address.index);
    });
    return found;
  }
  #markUsed(index) {
    this.#used.add(index312(index, "address index"));
    this.#maxUsed = Math.max(this.#maxUsed, index);
  }
  /** The owned note in a record, or null when it is not this account's. */
  openRecord(record2, cm) {
    try {
      const r = this.#account.scan(record2, cm, { full: true });
      return { note: r.note, cm: r.cm, amountAtomic: r.amountAtomic, nf: r.nf, address: { chain: r.chain, index: r.index } };
    } catch {
      return null;
    }
  }
  #spend(consumed) {
    const address = consumed?.address;
    if (!address || address.chain !== CHAIN_RECEIVING && address.chain !== CHAIN_CHANGE) {
      throw new Error("note has no known C7 address");
    }
    const keys = this.#account.spendKeys(address.chain, address.index);
    return { spendSecret: keys.spendSecret, change: this.descriptorAt(address.chain, address.index) };
  }
  /** C7 secrets stay in the proving worker; no spending-key getter is added. */
  prepareC7Deposit(wallet, options) {
    return wallet.prepareDeposit({
      ...options,
      domain: this.#account.domain,
      assetId: this.#account.assetId,
      recipient: options.recipient ?? this.selfRecipient()
    });
  }
  prepareC7Transfer(wallet, { consumed, ...options }) {
    const { spendSecret, change } = this.#spend(consumed);
    try {
      return wallet.prepareTransfer({
        ...options,
        domain: this.#account.domain,
        assetId: this.#account.assetId,
        change,
        root: consumed.root,
        spent: { note: consumed.note, index: consumed.index, path: consumed.path, spendSecret }
      });
    } finally {
      spendSecret.fill(0);
    }
  }
  prepareC7Withdrawal(wallet, { consumed, ...options }) {
    const { spendSecret, change } = this.#spend(consumed);
    try {
      return wallet.prepareWithdrawal({
        ...options,
        domain: this.#account.domain,
        assetId: this.#account.assetId,
        change,
        root: consumed.root,
        spent: { note: consumed.note, index: consumed.index, path: consumed.path, spendSecret }
      });
    } finally {
      spendSecret.fill(0);
    }
  }
  /** J2 joins two owned notes; the new note goes to the address of note 0. */
  prepareC7Join(wallet, { consumed, ...options }) {
    if (!Array.isArray(consumed) || consumed.length !== 2) throw new Error("Two owned notes required");
    const spends = consumed.map((note) => this.#spend(note));
    try {
      return wallet.prepare({
        ...options,
        domain: this.#account.domain,
        assetId: this.#account.assetId,
        root: consumed[0].root,
        change: spends[0].change,
        notes: consumed.map((n, i) => ({ note: n.note, index: n.index, path: n.path, spendSecret: spends[i].spendSecret }))
      });
    } finally {
      for (const s of spends) s.spendSecret.fill(0);
    }
  }
  /** @deprecated Renamed to prepareC7Deposit; kept for one release. */
  prepareC6Deposit(wallet, options) {
    return this.prepareC7Deposit(wallet, options);
  }
  /** @deprecated Renamed to prepareC7Transfer; kept for one release. */
  prepareC6Transfer(wallet, options) {
    return this.prepareC7Transfer(wallet, options);
  }
  /** @deprecated Renamed to prepareC7Withdrawal; kept for one release. */
  prepareC6Withdrawal(wallet, options) {
    return this.prepareC7Withdrawal(wallet, options);
  }
  /** @deprecated Renamed to prepareC7Join; kept for one release. */
  prepareC6Join(wallet, options) {
    return this.prepareC7Join(wallet, options);
  }
  /** Derived identities are recovered from the words; there is no file backup. */
  backupJson() {
    return null;
  }
  #checkpointKey() {
    return this.#account.expand32("NeuraiZK/v3/scan-checkpoint", this.#scope);
  }
  /** Stable opaque journal namespace, never a spending or encryption key. */
  checkpointStoreId() {
    const key = this.#checkpointKey();
    try {
      return hex3(sha2562(concat4(utf85("Neurai/C7/journal-id/v1"), key)));
    } finally {
      key.fill(0);
    }
  }
  sealCheckpoint(checkpoint) {
    const key = this.#checkpointKey();
    try {
      return sealScanCheckpoint(checkpoint, key);
    } finally {
      key.fill(0);
    }
  }
  openCheckpoint(encoded) {
    const key = this.#checkpointKey();
    try {
      return openScanCheckpoint(encoded, key);
    } finally {
      key.fill(0);
    }
  }
  lock() {
    this.#account.lock();
  }
};
function describeReceiving(identity, scan) {
  if (!(identity instanceof C7WalletIdentity)) throw new Error("C7 wallet identity required");
  const received = /* @__PURE__ */ new Map();
  for (const note of scan?.notes ?? []) {
    if (note.address?.chain === CHAIN_RECEIVING) received.set(note.address.index, (received.get(note.address.index) ?? 0n) + BigInt(note.amountAtomic));
  }
  const current = identity.currentIndex();
  return {
    kind: "derived",
    derivation: identity.derivation,
    family: identity.family,
    storageId: identity.storageId,
    fingerprint: identity.fingerprint,
    account: identity.account,
    gap: identity.gap,
    issued: identity.issued,
    maxUsed: identity.maxUsed,
    current: { index: current, address: identity.addressAt(CHAIN_RECEIVING, current) },
    used: identity.usedIndexes.map((index) => ({ index, address: identity.addressAt(CHAIN_RECEIVING, index), receivedAtomic: String(received.get(index) ?? 0n) }))
  };
}

// src/wallet-service-rpc.js
var HASH = /^[0-9a-f]{64}$/;
var own = (object2, key) => Object.prototype.hasOwnProperty.call(object2, key);
var object = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
var READ_METHODS = /* @__PURE__ */ new Set([
  "getblockchaininfo",
  "getblockcount",
  "getblockhash",
  "getblockheader",
  "getbestblockhash",
  "getblock",
  "getspentinfo",
  "getrawmempool",
  "decoderawtransaction",
  "getprivacypoolinfo",
  "getprivacypoolupdates",
  "getprivacypoolchunks",
  "getprivacypoolchunk",
  "getaddressbalance",
  "getaddressdeltas",
  "getaddressutxos",
  "getaddressmempool",
  "getrawtransaction",
  "gettxout",
  "estimatesmartfee",
  "getassetdata",
  "listassets",
  "listassetbalancesbyaddress",
  "listaddressesbyasset",
  "checkaddresstag",
  "listtagsforaddress",
  "listaddressesfortag",
  "checkaddressrestriction",
  "checkglobalrestriction",
  "getverifierstring",
  "isvalidverifierstring",
  "listdepinaddresses",
  "listdepinholders",
  "checkdepinvalidity",
  "validateaddress",
  "getpubkey",
  "testmempoolaccept"
]);
function createWalletServiceRpc({ request, hello, expectedGenesis, expectedServiceId } = {}) {
  if (typeof request !== "function") throw new TypeError("A correlated WSS request function is required");
  if (typeof expectedGenesis !== "string" || !HASH.test(expectedGenesis)) throw new Error("Pin the expected wallet-service genesis");
  if (!object(hello) || hello.protocol !== "wss/2" || hello.exact_amounts !== true || hello.wallet_rpc?.amounts !== "rpc-native-units" || hello.wallet_rpc?.numeric_encoding !== "safe-number-or-string" || !Array.isArray(hello.wallet_rpc?.methods) || hello.wallet_rpc.methods.some((m) => typeof m !== "string")) {
    throw new Error("The wallet service must negotiate wss/2 with native exact wallet RPC");
  }
  if (hello.genesis_hash !== expectedGenesis) throw new Error("Wallet-service genesis mismatch");
  if (expectedServiceId !== void 0 && (typeof expectedServiceId !== "string" || !expectedServiceId || hello.service_id !== expectedServiceId)) {
    throw new Error("Wallet-service identity mismatch");
  }
  const advertised = new Set(hello.wallet_rpc.methods);
  return async (method, params = []) => {
    if (!Array.isArray(params)) throw new TypeError("RPC params must be an array");
    const broadcast = method === "sendrawtransaction";
    if (broadcast) {
      if (params.length !== 1 || typeof params[0] !== "string" || params[0].length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(params[0])) {
        throw new TypeError("WSS broadcast requires exactly one raw transaction hex argument");
      }
    } else if (!READ_METHODS.has(method) || !advertised.has(method)) {
      throw new Error("Wallet-service RPC method unavailable: " + String(method));
    }
    let reply;
    try {
      reply = await request(
        broadcast ? "tx.broadcast" : "rpc.call",
        broadcast ? { rawtx: params[0] } : { method, params }
      );
    } catch (cause) {
      const error = new Error("Wallet-service transport failed", { cause });
      if (broadcast) error.uncertain = true;
      throw error;
    }
    if (!object(reply) || own(reply, "error") && reply.error !== null && (!object(reply.error) || own(reply, "result")) || !own(reply, "result") && !object(reply.error) || own(reply, "result") && reply.result === void 0) {
      const error = new Error("Invalid wallet-service RPC response");
      if (broadcast) error.uncertain = true;
      throw error;
    }
    if (object(reply.error)) {
      const error = new Error(typeof reply.error.message === "string" ? reply.error.message : "Wallet-service RPC failed");
      const nodeCode = reply.error.node_code;
      if (Number.isInteger(nodeCode) && nodeCode < 0) error.code = nodeCode;
      else if (Number.isInteger(reply.error.code) && reply.error.code >= 1e3) error.code = reply.error.code;
      if (Number.isInteger(reply.error.code)) error.serviceCode = reply.error.code;
      if (Number.isInteger(reply.error.retry_after_seconds) && reply.error.retry_after_seconds > 0) {
        error.retryAfterSeconds = reply.error.retry_after_seconds;
      }
      if (broadcast && !(Number.isInteger(nodeCode) && nodeCode < 0)) error.uncertain = true;
      throw error;
    }
    if (broadcast) {
      if (!object(reply.result) || typeof reply.result.txid !== "string" || !HASH.test(reply.result.txid)) {
        throw Object.assign(new Error("Invalid wallet-service broadcast result"), { uncertain: true });
      }
      return reply.result.txid;
    }
    return reply.result;
  };
}

// src/amounts.js
var ATOMIC_PER_XNA = 100000000n;
var MAX_ATOMIC = 2100000000000000000n;
var DECIMAL = /^(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/i;
function rpcAmountToSatoshis(value) {
  if (typeof value === "number" && !Number.isFinite(value)) throw new Error("Invalid RPC amount");
  const text4 = typeof value === "number" ? String(value) : value;
  if (typeof text4 !== "string") throw new Error("Invalid RPC amount");
  const match = DECIMAL.exec(text4);
  if (!match) throw new Error("Invalid RPC amount");
  const fraction = match[2] ?? "";
  const exponent = Number(match[3] ?? 0);
  if (!Number.isSafeInteger(exponent) || Math.abs(exponent) > 100) throw new Error("Invalid RPC amount");
  const digits = BigInt(match[1] + fraction);
  const scale = 8 - fraction.length + exponent;
  let satoshis;
  if (scale >= 0) satoshis = digits * 10n ** BigInt(scale);
  else {
    const divisor = 10n ** BigInt(-scale);
    if (digits % divisor !== 0n) throw new Error("RPC amount has more than 8 decimals");
    satoshis = digits / divisor;
  }
  if (satoshis > MAX_ATOMIC) throw new Error("RPC amount out of range");
  return satoshis;
}
function parseXna(text4, { allowZero = false } = {}) {
  const value = typeof text4 === "string" ? text4.trim() : "";
  const match = /^(\d+)(?:\.(\d{1,8}))?$/.exec(value);
  if (!match) throw new Error("Enter a decimal XNA amount with at most 8 decimal places");
  const satoshis = BigInt(match[1]) * ATOMIC_PER_XNA + BigInt((match[2] ?? "").padEnd(8, "0"));
  if (satoshis > MAX_ATOMIC) throw new Error("Amount is outside the supported range");
  if (!allowZero && satoshis === 0n) throw new Error("Amount must be greater than zero");
  return satoshis;
}
function formatXna(satoshis) {
  const value = BigInt(satoshis);
  if (value < 0n) return "-" + formatXna(-value);
  const whole = value / ATOMIC_PER_XNA;
  const fraction = (value % ATOMIC_PER_XNA).toString().padStart(8, "0").replace(/0+$/, "");
  return fraction ? `${whole}.${fraction}` : String(whole);
}

// src/pool-client.js
var LEGACY_P2PKH = /^76a914[0-9a-f]{40}88ac$/;
var STRICT_SCRIPT = /^(?:52|53)20[0-9a-f]{64}$/;
var accepts = (script) => LEGACY_P2PKH.test(script) || STRICT_SCRIPT.test(script);
var POOL_READ_RPC_METHODS = Object.freeze([
  "getblockchaininfo",
  "getblockhash",
  "getbestblockhash",
  "getblockcount",
  "getblock",
  "getrawtransaction",
  "gettxout",
  "getspentinfo",
  "getprivacypoolupdates",
  "getprivacypoolchunks",
  "getprivacypoolchunk"
]);
function isPoolReadRpc(method) {
  return POOL_READ_RPC_METHODS.includes(method);
}
function message(error) {
  if (error instanceof Error) return error.message;
  if (error && typeof error === "object") return error.description ?? error.error?.message ?? JSON.stringify(error);
  return String(error);
}
async function assertPoolChain(rpc, manifest) {
  if (await rpc("getblockhash", [0]) !== manifest.genesis) throw new Error("RPC node is not on the network of this pool");
}
async function confirmedPoolCoins(rpc, utxos, { baseCurrency }) {
  const coins = [];
  for (const row of utxos) {
    if (!accepts(row.script) || row.assetName !== baseCurrency) continue;
    const live = await rpc("gettxout", [row.txid, row.outputIndex, true]);
    if (!live || live.confirmations < 1) continue;
    const coin = { ...row, vout: row.outputIndex, valueSats: String(row.satoshis), scriptHex: row.script };
    coins.push(coin);
  }
  return coins;
}
async function checkPoolCoin(rpc, coin) {
  const live = await rpc("gettxout", [coin.txid, coin.vout, true]);
  if (!live || live.confirmations < 1 || live.scriptPubKey?.hex !== coin.scriptHex || !accepts(coin.scriptHex)) {
    throw new Error("Funding coin is spent, unconfirmed or unsupported");
  }
  if (rpcAmountToSatoshis(live.value).toString() !== String(coin.valueSats)) throw new Error("Funding value mismatch");
}
async function withdrawalScript(rpc, address) {
  const result = await rpc("validateaddress", [String(address ?? "").trim()]);
  if (!result?.isvalid || !accepts(result.scriptPubKey ?? "")) throw new Error("Withdrawals from this pool require a Legacy, PQ or ECDSA address");
  return result.scriptPubKey;
}
async function recheckInputs(rpc, manifest, points) {
  await assertPoolChain(rpc, manifest);
  for (const p of points) {
    if (!await rpc("gettxout", [p.txid, p.vout, true])) throw new Error("An input was spent while preparing. Refresh and rebuild the transaction.");
  }
}
function rejection(result, fallback) {
  const reason = result?.["reject-reason"] ?? fallback;
  if (/fee not met/.test(reason) && Number.isSafeInteger(result?.vsize))
    return `${reason} (${result.vsize} vbytes with the script work; choose a higher fee)`;
  return reason;
}
async function admitTransaction(rpc, raw) {
  const check = await rpc("testmempoolaccept", [[raw]]);
  if (!check?.[0]?.allowed) throw new Error(rejection(check?.[0], "Node did not accept the prepared transaction"));
  const decoded = await rpc("decoderawtransaction", [raw]);
  return { txid: decoded.txid, decoded };
}
async function inspectFundingTransaction(rpc, raw) {
  const tx = await rpc("decoderawtransaction", [raw]);
  const check = await rpc("testmempoolaccept", [[raw]]);
  if (!check?.[0]?.allowed) throw new Error(check?.[0]?.["reject-reason"] ?? "Funding transaction rejected");
  let inputs = 0n;
  for (const input of tx.vin) {
    const live = await rpc("gettxout", [input.txid, input.vout, true]);
    if (!live) throw new Error("Funding input already spent");
    inputs += rpcAmountToSatoshis(live.value);
  }
  const outputs = tx.vout.reduce((sum, output) => sum + rpcAmountToSatoshis(output.value), 0n);
  return { txid: tx.txid, feeAtomic: inputs - outputs, points: tx.vin.map((input) => ({ txid: input.txid, vout: input.vout })) };
}
async function publishTransaction(rpc, manifest, { raw, txid, points }, { onBroadcast } = {}) {
  await recheckInputs(rpc, manifest, points);
  const check = await rpc("testmempoolaccept", [[raw]]);
  if (!check?.[0]?.allowed) throw new Error(rejection(check?.[0], "Transaction is no longer admissible"));
  const decoded = await rpc("decoderawtransaction", [raw]);
  if (decoded?.txid !== txid) throw new Error("Prepared transaction ID does not match its bytes");
  onBroadcast?.(txid);
  let sent;
  try {
    sent = await rpc("sendrawtransaction", [raw]);
  } catch (error) {
    throw Object.assign(new Error("Publication result is uncertain: " + message(error)), { uncertain: true });
  }
  if (sent !== txid) throw Object.assign(new Error("Unexpected transaction ID; check the explorer before retrying"), { uncertain: true });
  return sent;
}
async function publicationStatus(rpc, manifest, { txid, raw, points = [] }) {
  await assertPoolChain(rpc, manifest);
  let tx = null;
  try {
    tx = await rpc("getrawtransaction", [txid, true]);
  } catch {
    tx = null;
  }
  if (tx) {
    if (tx.txid !== txid) throw new Error("RPC returned another transaction");
    return tx.confirmations > 0 ? "confirmed" : "mempool";
  }
  if (!raw) throw new Error("Transaction status is unavailable. Keep its ID and check the explorer.");
  await recheckInputs(rpc, manifest, points);
  const acceptance = await rpc("testmempoolaccept", [[raw]]);
  if (!acceptance?.[0]?.allowed) throw new Error("Publication remains uncertain. Do not build a replacement yet.");
  return "retryable";
}

// src/c7-raw-transaction.js
var hex4 = (bytes6) => Array.from(bytes6, (b) => b.toString(16).padStart(2, "0")).join("");
var bytes3 = (value) => Uint8Array.from(value.match(/../g) ?? [], (b) => parseInt(b, 16));
function readC7RawTransaction(raw) {
  if (typeof raw !== "string" || !/^(?:[0-9a-f]{2})+$/.test(raw) || raw.length > 8e5) throw new Error("Canonical bounded transaction hex required");
  const b = bytes3(raw);
  let at = 0;
  function take(n2) {
    if (!Number.isSafeInteger(n2) || n2 < 0 || at + n2 > b.length) throw new Error("Truncated transaction");
    const out = b.slice(at, at + n2);
    at += n2;
    return out;
  }
  const int = (n2) => {
    let v = 0n;
    const a = take(n2);
    for (let i = n2 - 1; i >= 0; i--) v = (v << 8n) + BigInt(a[i]);
    return v;
  };
  function count() {
    const f = Number(int(1));
    if (f < 253) return f;
    const v = int(f === 253 ? 2 : f === 254 ? 4 : 8);
    if (v < (f === 253 ? 253n : f === 254 ? 65536n : 4294967296n) || v > BigInt(b.length)) throw new Error("Invalid CompactSize");
    return Number(v);
  }
  const blob = () => hex4(take(count()));
  const version = Number(int(4));
  if (version !== 3) throw new Error("C7 pool transactions are version 3");
  let flags = 0;
  if (b[at] === 0) {
    take(1);
    flags = Number(int(1));
    if (!flags || flags & ~3) throw new Error("Unknown witness flags");
  }
  const baseStart = at;
  const inputs = [], outputs = [], refs = [];
  let n = count();
  if (!n || n > 1e4) throw new Error("Invalid input count");
  for (let i = 0; i < n; i++) inputs.push({ txid: hex4(take(32).reverse()), vout: Number(int(4)), scriptSig: blob(), sequence: Number(int(4)), witness: [] });
  n = count();
  if (!n || n > 1e4) throw new Error("Invalid output count");
  for (let i = 0; i < n; i++) outputs.push({ valueAtomic: String(int(8)), script: blob() });
  if (flags & 2) {
    n = count();
    if (!n || n > 1e4) throw new Error("Invalid reference count");
    for (let i = 0; i < n; i++) refs.push({ txid: hex4(take(32).reverse()), vout: Number(int(4)) });
  }
  const baseEnd = at;
  if (flags & 1) {
    for (const input of inputs) {
      n = count();
      if (n > 1e3) throw new Error("Invalid witness count");
      for (let j = 0; j < n; j++) input.witness.push(blob());
    }
    if (!inputs.some((i) => i.witness.length)) throw new Error("Superfluous witness marker");
  }
  const locktime = Number(int(4));
  if (at !== b.length) throw new Error("Trailing transaction bytes");
  const marker = flags & 2 ? Uint8Array.of(0, 2) : new Uint8Array(0);
  const base = new Uint8Array(4 + marker.length + baseEnd - baseStart + 4);
  base.set(b.slice(0, 4));
  base.set(marker, 4);
  base.set(b.slice(baseStart, baseEnd), 4 + marker.length);
  base.set(b.slice(-4), base.length - 4);
  const txid = hex4(sha2562(sha2562(base)).reverse());
  return { version, inputs, outputs, refs, locktime, txid };
}

// src/c7-deployment.js
var hex5 = (b) => Array.from(b, (n) => n.toString(16).padStart(2, "0")).join("");
var unhex3 = (s) => Uint8Array.from(s.match(/../g) ?? [], (n) => parseInt(n, 16));
var hash = (s) => hex5(sha2562(new TextEncoder().encode(s)));
var point = (i) => `${i.txid}:${i.vout}`;
var HASH2 = /^[0-9a-f]{64}$/;
var FR2 = 21888242871839275222246405745257275088548364400416034343698204186575808495617n;
var forms = ["D0", "D1", "T1", "T2", "T3", "W_partial_no_change", "W_partial_change", "W_full_no_change", "J2"];
function field(s) {
  if (!HASH2.test(s) || BigInt("0x" + s) >= FR2) throw Error("Noncanonical C7 field");
  return s;
}
function stateTemplate(s) {
  if (typeof s !== "string" || !/^5120[0-9a-f]+75$/.test(s) || s.length < 140) throw Error("C7 state asset script required");
  return s.slice(0, -66);
}
function validateC7Deployment(d) {
  if (!d || !HASH2.test(d.genesis) || !HASH2.test(d.commitment) || d.kind !== "xna" || typeof d.emission !== "string" || !/^[0-9a-f]{64}:\d{1,10}$/.test(d.emission) || !Number.isSafeInteger(d.anchor?.height) || d.anchor.height < 0 || !HASH2.test(d.anchor.hash) || !/^[0-9a-f]{64}:0$/.test(d.anchor.outpoint) || !/^[0-9a-f]{290}$/.test(d.anchor.opening) || !Array.isArray(d.leaves) || !d.leaves.length || d.leaves.length > 64) throw Error("Pinned C7 deployment required");
  if (!d.anchor.script.startsWith("5120" + d.commitment) || hex5(poseidonBytes(unhex3(d.anchor.opening))) !== d.anchor.script.slice(-66, -2)) throw Error("Pinned state opening mismatch");
  stateTemplate(d.anchor.script);
  const scripts = /* @__PURE__ */ new Set();
  for (const l of d.leaves) {
    if (!forms.includes(l.form) || typeof l.script !== "string" || !/^(?:[0-9a-f]{2})+$/.test(l.script) || l.script.length > 2e4 || scripts.has(l.script) || !Array.isArray(l.args) || new Set(l.args).size !== l.args.length || l.args.some((a) => typeof a !== "string") || ["proof", "vk", ...[0, 1, 2, 3, 4].map((i) => "tree" + i)].some((a) => !l.args.includes(a))) throw Error("Pinned C7 leaf specification required");
    scripts.add(l.script);
  }
  return d;
}
function describe(tx, d) {
  const w = tx.inputs[0]?.witness;
  if (!w || w[0] !== "10") throw Error("C7 NoAuth MAST witness required");
  const leaf = d.leaves.find((l) => l.script === w.at(-2));
  if (!leaf || w.length !== leaf.args.length + 3) throw Error("Unknown C7 leaf or witness shape");
  const args = Object.fromEntries(leaf.args.map((name, i) => [name, w[i + 1]]));
  const transcript = [0, 1, 2, 3, 4].map((i) => args["tree" + i]).join("");
  if (transcript.slice(0, 4) !== (leaf.form === "J2" ? "03" : "02") + forms.indexOf(leaf.form).toString(16).padStart(2, "0") || transcript.length < 648 || transcript.length > 32768) throw Error("C7 transcript profile/form mismatch");
  const nfs = leaf.form.startsWith("D") ? [] : [field(transcript.slice(584, 648)), ...leaf.form === "J2" ? [field(transcript.slice(648, 712))] : []];
  if (nfs.some((s) => /^0+$/.test(s)) || new Set(nfs).size !== nfs.length) throw Error("Invalid C7 nullifiers");
  const stable = Object.fromEntries(Object.entries(args).filter(([k]) => !/^tree[0-4]$/.test(k) && k !== "prevouts").sort());
  const payout = leaf.form.startsWith("W") ? tx.outputs[leaf.form === "W_full_no_change" ? 1 : 2] : null;
  const funding = leaf.form.startsWith("D") ? tx.inputs[tx.inputs.length - 1] : null;
  const operation = leaf.form.startsWith("W") ? "W" : leaf.form.startsWith("D") ? "D" : leaf.form;
  return { nfs, operationId: hash(JSON.stringify([
    "NeuraiC6Intent/v1",
    d.genesis,
    d.commitment,
    operation,
    stable,
    payout ? [payout.valueAtomic, payout.script] : null,
    funding ? point(funding) : null
  ])) };
}
function c7Intent(raw, deployment) {
  const d = validateC7Deployment(deployment), tx = readC7RawTransaction(raw), parsed = describe(tx, d);
  if (tx.locktime || tx.refs.length || tx.inputs.some((i) => i.sequence !== 4294967295)) throw Error("C7 transaction fixed fields changed");
  return { operationId: parsed.operationId, pool: d.commitment, nullifiers: parsed.nfs };
}

// src/pool-fee.js
var POOL_FORMS = Object.freeze([
  "D0",
  "D1",
  "T1",
  "T2",
  "T3",
  "W_partial_no_change",
  "W_partial_change",
  "W_full_no_change",
  "J2"
]);
var WORK_WEIGHT_PER_POSEIDON_PERMUTATION = 80;
var POOL_MIN_RELAY_FEE_PER_KVB = 1000000n;
var PUBLICATION_SIZE = 4096;
var permutations = (bytes6) => Math.floor(bytes6 / 62) + 1;
var ascii = (text4) => new TextEncoder().encode(text4).length;
function transitionWork(index) {
  const outputs = index < 2 || index === 6 || index === 8 ? 1 : index < 5 ? index - 1 : 0;
  const spend = index >= 2 ? 1 : 0, nullifiers = index === 8 ? 2 : spend;
  return 6 + 134 * nullifiers + 198 * outputs + 32 * spend + 64 * (outputs > 0 ? 1 : 0) + (index < 2 ? 1 : 0);
}
function poolPoseidonWork(form) {
  const index = POOL_FORMS.indexOf(form);
  if (index < 0) throw new Error("Unknown pool transaction form: " + form);
  let work = transitionWork(index);
  if (form !== "W_partial_no_change" && form !== "W_full_no_change") {
    const tag = form === "J2" ? ascii("NeuraiPoolC6/J2/data") : ascii("NIP045/dat");
    work += permutations(tag) + 2 * permutations(32 + PUBLICATION_SIZE / 2);
  }
  if (form === "D0" || form === "D1") work += permutations(ascii("NIP045/dep") + 8 + 32);
  if (form.startsWith("W_")) work += permutations(ascii("NeuraiPoolC6/pay") + 1 + 34);
  return work;
}
var BASE_VSIZE = Object.freeze({ D: 4100, W: 4800, T1: 4600, T2: 5400, T3: 6200, J2: 6200 });
var OPERATION_FORMS = Object.freeze({
  D: ["D0", "D1"],
  W: ["W_partial_no_change", "W_partial_change", "W_full_no_change"],
  T1: ["T1"],
  T2: ["T2"],
  T3: ["T3"],
  J2: ["J2"]
});
function poolVirtualSize(operation, { form, pqFunding = false } = {}) {
  const forms2 = OPERATION_FORMS[operation];
  if (!forms2) throw new Error("Unknown pool operation: " + operation);
  if (form !== void 0 && !forms2.includes(form)) throw new Error(`Form ${form} is not a ${operation} transaction`);
  const work = Math.max(...(form === void 0 ? forms2 : [form]).map(poolPoseidonWork));
  const base = BASE_VSIZE[operation] + (operation === "D" && pqFunding ? 1e3 : 0);
  return Math.max(base, Math.ceil(work * WORK_WEIGHT_PER_POSEIDON_PERMUTATION / 4));
}
function poolRequiredFee(operation, { feeRatePerKvB = POOL_MIN_RELAY_FEE_PER_KVB, form, pqFunding = false } = {}) {
  const rate = BigInt(feeRatePerKvB);
  if (rate < 0n) throw new Error("Negative fee rate");
  const vsize = BigInt(poolVirtualSize(operation, { form, pqFunding }));
  return (vsize * rate + 999n) / 1000n;
}
function assertPoolFee(operation, fee, options = {}) {
  const required = poolRequiredFee(operation, options);
  if (BigInt(fee) < required) {
    const vsize = poolVirtualSize(operation, options);
    throw new Error(`The pool fee (${formatXna(BigInt(fee))} XNA) does not cover the network fee of this ${options.form ?? operation} transaction (${formatXna(required)} XNA for ${vsize} vbytes with its Poseidon work); choose a higher fee`);
  }
  return required;
}

// src/journal-store.js
var IndexedDbJournalStore = class {
  #database;
  constructor({ indexedDB = globalThis.indexedDB, name = "neurai-sponsor-journal-v1" } = {}) {
    if (!indexedDB || typeof name !== "string" || !name) throw new Error("IndexedDB journal storage is required");
    this.#database = new Promise((resolve, reject) => {
      const request = indexedDB.open(name, 1);
      request.onupgradeneeded = () => request.result.createObjectStore("journals");
      request.onerror = () => reject(request.error ?? new Error("Journal database open failed"));
      request.onblocked = () => reject(new Error("Journal database upgrade is blocked"));
      request.onsuccess = () => resolve(request.result);
    });
  }
  async #run(key, expected, replacement, write) {
    const db = await this.#database;
    return new Promise((resolve, reject) => {
      const tx = write ? db.transaction("journals", "readwrite", { durability: "strict" }) : db.transaction("journals", "readonly");
      const store = tx.objectStore("journals");
      const request = store.get(key);
      let result;
      request.onsuccess = () => {
        const current = request.result ?? null;
        if (write) {
          result = current === expected;
          if (result) store.put(replacement, key);
        } else result = current;
      };
      tx.oncomplete = () => resolve(result);
      tx.onabort = tx.onerror = () => reject(tx.error ?? new Error("Journal storage transaction failed"));
    });
  }
  read(key) {
    return this.#run(key, null, null, false);
  }
  compareAndSwap(key, expected, replacement) {
    return this.#run(key, expected, replacement, true);
  }
  /** Deletes an entry: pages of the pool state that no head names any more. */
  async remove(key) {
    const db = await this.#database;
    return new Promise((resolve, reject) => {
      const tx = db.transaction("journals", "readwrite");
      tx.objectStore("journals").delete(key);
      tx.oncomplete = () => resolve();
      tx.onabort = tx.onerror = () => reject(tx.error ?? new Error("Journal storage transaction failed"));
    });
  }
  async close() {
    (await this.#database).close();
  }
};

// src/c7-worker-client.js
function errorText(value, depth = 0) {
  if (depth > 4) return "C7 request failed";
  if (typeof value === "string" && value.trim()) return value;
  if (value && typeof value === "object") {
    for (const key of ["message", "description"]) if (typeof value[key] === "string" && value[key].trim()) return value[key];
    if (value.error !== void 0) return errorText(value.error, depth + 1);
  }
  return "C7 request failed";
}
var C7WorkerClient = class {
  #worker;
  #rpc;
  #store;
  #stage;
  #scan;
  #pending = null;
  #stopped = false;
  /** `store` holds the encrypted journal and the pool state: read, compareAndSwap and, to drop pages no longer
   * used, remove. `onStage(message, progress)` follows a request; `onScan(reply)` gets each balance as it is known,
   * the one read before the spends of the pool are verified and the verified one. */
  constructor({ worker, rpc, store, onStage, onScan, onCrash }) {
    if (!worker || typeof rpc !== "function" || !store?.read || !store?.compareAndSwap) throw Error("C7 worker, RPC and durable CAS store required");
    this.#worker = worker;
    this.#rpc = rpc;
    this.#store = store;
    this.#stage = onStage;
    this.#scan = onScan;
    worker.onmessage = (e) => {
      void this.#handle(e.data);
    };
    worker.onerror = (e) => {
      e.preventDefault?.();
      const error = Error(e.message || "C7 worker stopped");
      this.terminate(error);
      onCrash?.(error);
    };
    worker.onmessageerror = () => {
      const error = Error("C7 worker message could not be decoded");
      this.terminate(error);
      onCrash?.(error);
    };
  }
  get stopped() {
    return this.#stopped;
  }
  async #handle(data) {
    if (this.#stopped) return;
    if (["rpc", "journal-read", "journal-write", "journal-remove"].includes(data?.type)) {
      let result, error;
      try {
        if (data.type === "rpc") {
          if (!["getblockchaininfo", "getblockhash", "getblockcount", "getbestblockhash", "getblock", "getrawtransaction", "gettxout", "getspentinfo", "getprivacypoolupdates", "getprivacypoolchunks", "getprivacypoolchunk"].includes(data.method)) throw Error("C7 worker RPC must be read-only");
          result = await this.#rpc(data.method, data.params);
          if (result === void 0) throw Error("C7 RPC returned no result: " + data.method);
          if (result?.error) throw Error(errorText(result.error));
        } else {
          if (typeof data.key !== "string" || data.key.length > 200) throw Error("C7 journal key");
          if (data.type === "journal-write") {
            if (typeof data.replacement !== "string" || data.replacement.length > 8001e3 || !(data.expected === null || typeof data.expected === "string")) throw Error("C7 encrypted journal bounds");
            result = await this.#store.compareAndSwap(data.key, data.expected, data.replacement);
          } else if (data.type === "journal-remove") {
            if (!/^(c7-pool-page-v1|c6-scan-state-v2|c6-scan-prefix-v1):/.test(data.key)) throw Error("C7 worker may not remove this entry");
            if (typeof this.#store.remove !== "function") result = null;
            else {
              await this.#store.remove(data.key);
              result = true;
            }
          } else result = await this.#store.read(data.key);
        }
      } catch (e) {
        error = errorText(e);
      }
      if (!this.#stopped) this.#worker.postMessage({ type: data.type === "rpc" ? "rpc-result" : "journal-result", id: data.id, result, error });
      return;
    }
    if (data?.type === "stage") {
      this.#stage?.(data.message, data.progress);
      return;
    }
    if (data?.type === "scan") this.#scan?.(data);
    if (!this.#pending) return;
    if (data.type === "done") {
      const p = this.#pending;
      this.#pending = null;
      p.resolve(p.result);
    } else if (data.type === "error") {
      const p = this.#pending;
      this.#pending = null;
      p.reject(Error(errorText(data.message)));
    } else this.#pending.result[data.type] = data;
  }
  request(type, payload = {}) {
    if (this.#stopped) return Promise.reject(Error("C7 worker terminated"));
    if (this.#pending) return Promise.reject(Error("C7 operation already running"));
    return new Promise((resolve, reject) => {
      this.#pending = { resolve, reject, result: {} };
      try {
        this.#worker.postMessage({ type, ...payload });
      } catch (e) {
        this.terminate(Error(errorText(e)));
      }
    });
  }
  derive(options) {
    return this.request("derive", options);
  }
  openJournal(options = {}) {
    return this.request("journal-open", options);
  }
  /** `detectionBudgetMs` bounds the time this scan spends looking for the wallet's notes in older pool history; the
   * reply's `status.detectionComplete` says whether the search is over, and the next scan goes on with it. */
  scan(options = {}) {
    return this.request("scan", options.detectionBudgetMs === void 0 ? {} : { detectionBudgetMs: options.detectionBudgetMs });
  }
  /** «Search from the start»: forgets the birth block of the history and the one given to derive, so the next scans
   * look for the wallet's notes in the whole pool history. */
  forgetBirth() {
    return this.request("forget-birth");
  }
  async prepare(options) {
    return (await this.request("prepare", options)).prepared.result;
  }
  async rebuild(id, options = {}) {
    return (await this.request("rebuild", { ...options, id })).prepared.result;
  }
  async recordSigned(id, raw) {
    const reply = await this.request("record-signed", { id, raw });
    return { ...reply.signed.result, ...reply.journal ? { journal: reply.journal } : {} };
  }
  broadcastAttempt(id) {
    return this.request("record-broadcast", { id });
  }
  async backup() {
    return (await this.request("journal-backup")).backup.result;
  }
  newAddress() {
    return this.request("new-address");
  }
  releaseDraft(id) {
    return this.request("release-draft", { id });
  }
  terminate(error = Error("C7 worker terminated")) {
    this.#stopped = true;
    this.#worker.terminate?.();
    this.#pending?.reject(error);
    this.#pending = null;
  }
};

// src/c7-birth.js
var C7_BIRTH_MARGIN = 10;
async function c7WalletBirth(rpc, { margin = C7_BIRTH_MARGIN } = {}) {
  if (typeof rpc !== "function" || !Number.isSafeInteger(margin) || margin < 0) throw Error("C7 birth: options");
  const tip = await rpc("getblockcount", []);
  if (!Number.isSafeInteger(tip) || tip < 0) throw Error("C7 birth: tip");
  const height = Math.max(0, tip - margin), hash3 = await rpc("getblockhash", [height]);
  if (typeof hash3 !== "string" || !/^[0-9a-f]{64}$/.test(hash3)) throw Error("C7 birth: block hash");
  return { height, hash: hash3 };
}
var C7_CHUNK_STATE_BYTES = 1e5;
var C7_CHUNK_RECORDS_BYTES = 25e4;
async function c7PoolDownloadEstimate(rpc, deployment, { birthHeight = null } = {}) {
  if (typeof rpc !== "function" || !(birthHeight === null || Number.isSafeInteger(birthHeight) && birthHeight >= 0)) throw Error("C7 download estimate: options");
  const [txid, vout] = validateC7Deployment(deployment).anchor.outpoint.split(":");
  let list;
  try {
    list = await rpc("getprivacypoolchunks", [{ txid, vout: Number(vout) }, 0]);
  } catch {
    return null;
  }
  if (list?.format !== "c7-compact-v2" || !Array.isArray(list.chunks)) return null;
  const searched = list.chunks.filter((c) => birthHeight === null || !(c?.last_height < birthHeight)).length;
  return { chunks: list.chunks.length, bytes: list.chunks.length * C7_CHUNK_STATE_BYTES + searched * C7_CHUNK_RECORDS_BYTES };
}

// src/pool-state.js
var encoder2 = new TextEncoder();
var MAX_INDEX3 = 4294967295;
function bytes323(value, name) {
  if (!(value instanceof Uint8Array) || value.length !== 32) {
    throw new TypeError(`${name} must be 32 bytes`);
  }
  decodeField(value);
  return value;
}
function uint32(value, name) {
  if (!Number.isSafeInteger(value) || value < 0 || value > MAX_INDEX3) {
    throw new RangeError(`${name} is not a uint32`);
  }
  const out = new Uint8Array(4);
  new DataView(out.buffer).setUint32(0, value, true);
  return out;
}
function concat5(...parts) {
  const out = new Uint8Array(parts.reduce((n, part) => n + part.length, 0));
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}
function poolTreeNode(left, right) {
  return encodeField(poseidonPermutation([
    0n,
    decodeField(bytes323(left, "left")),
    decodeField(bytes323(right, "right"))
  ])[0]);
}
function poolIndexedLeaf(kind, value, nextValue, nextIndex) {
  if (kind !== "cm" && kind !== "nf") throw new TypeError("indexed kind must be cm or nf");
  return poseidonBytes(concat5(
    encoder2.encode(`NIP043/${kind}leaf`),
    encodeField(value),
    encodeField(nextValue),
    uint32(nextIndex, "next index")
  ));
}

// src/c7-transaction.js
var C7_FORMS = ["D0", "D1", "T1", "T2", "T3", "W_partial_no_change", "W_partial_change", "W_full_no_change", "J2"];
var ZERO = new Uint8Array(32);
var MAX = 2100000000000000000n;
var QUANTUM = 10000000000n;
var c7Hex = (b) => Array.from(b, (v) => v.toString(16).padStart(2, "0")).join("");
function c7Unhex(s) {
  need(typeof s === "string" && /^(?:[0-9a-f]{2})*$/.test(s), "canonical hex");
  return Uint8Array.from(s.match(/../g) ?? [], (v) => parseInt(v, 16));
}
var eq = (a, b) => c7Hex(a) === c7Hex(b);
var text2 = (s) => new TextEncoder().encode(s);
function c7Cat(...parts) {
  const b = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let i = 0;
  for (const p of parts) {
    b.set(p, i);
    i += p.length;
  }
  return b;
}
function need(ok, msg) {
  if (!ok) throw Error("C7 transaction: " + msg);
}
function c7LE(n, size) {
  n = BigInt(n);
  need(n >= 0n, "unsigned");
  const b = new Uint8Array(size);
  for (let i = 0; i < size; i++, n >>= 8n) b[i] = Number(n & 255n);
  need(n === 0n, "overflow");
  return b;
}
var compact = (n) => n < 253 ? c7LE(n, 1) : n <= 65535 ? c7Cat(Uint8Array.of(253), c7LE(n, 2)) : c7Cat(Uint8Array.of(254), c7LE(n, 4));
var tagged = (s, b) => {
  const h = sha2562(text2(s));
  return sha2562(c7Cat(h, h, b));
};
function c7Outpoint(point3) {
  need(/^[0-9a-f]{64}:[0-9]+$/.test(point3), "outpoint");
  const [id, v] = point3.split(":");
  need(Number(v) <= 4294967295 && String(Number(v)) === v, "vout");
  return c7Cat(c7Unhex(id).reverse(), c7LE(v, 4));
}
var point2 = (b) => c7Hex(b.slice(0, 32).reverse()) + ":" + new DataView(b.buffer, b.byteOffset + 32, 4).getUint32(0, true);
function scriptNum(n) {
  n = BigInt(n);
  if (!n) return new Uint8Array();
  const b = [];
  for (; n; n >>= 8n) b.push(Number(n & 255n));
  if (b.at(-1) & 128) b.push(0);
  return Uint8Array.from(b);
}
function push(b) {
  need(b.length <= 75, "guard constant");
  return c7Cat(Uint8Array.of(b.length), b);
}
function c7Manifest(manifest) {
  need(manifest?.profile === C7_PROFILE, "C7 manifest required");
  return manifest;
}
function c7ReserveGuard(manifest) {
  need(typeof manifest.identity === "string" && /^[A-Z0-9_#./!~-]{1,64}$/.test(manifest.identity), "state identity");
  return c7Cat(c7Unhex("0052c420"), c7Unhex(manifest.commitment), c7Unhex("880051cf"), push(text2(manifest.identity)), c7Unhex("880051ce"), push(text2(manifest.identity)), c7Unhex("8800d50052c48851"));
}
function c7ReserveScript(manifest) {
  return c7Cat(c7Unhex("5120"), tagged("NeuraiAuthScript", c7Cat(Uint8Array.of(1, 0), sha2562(c7ReserveGuard(manifest)))));
}
var EMPTY;
var empties = () => {
  if (!EMPTY) {
    EMPTY = [ZERO];
    for (let i = 0; i < 32; i++) EMPTY.push(poolTreeNode(EMPTY[i], EMPTY[i]));
  }
  return EMPTY;
};
var Sparse = class _Sparse {
  constructor(under = null) {
    this.under = under;
    this.empty = empties();
    this.layers = Array.from({ length: 33 }, () => /* @__PURE__ */ new Map());
  }
  get(i, n) {
    return this.layers[i].get(n) ?? (this.under ? this.under.get(i, n) : this.empty[i]);
  }
  get root() {
    return this.get(32, 0);
  }
  path(n) {
    const p = [];
    for (let i = 0; i < 32; i++) {
      p.push(this.get(i, n % 2 ? n - 1 : n + 1));
      n = Math.floor(n / 2);
    }
    return p;
  }
  set(n, value) {
    need(Number.isInteger(n) && n >= 0 && n <= 4294967295, "tree slot");
    decodeField(value);
    this.layers[0].set(n, value);
    for (let i = 0; i < 32; i++) {
      n = Math.floor(n / 2);
      this.layers[i + 1].set(n, poolTreeNode(this.get(i, n * 2), this.get(i, n * 2 + 1)));
    }
  }
  /** The tree with `leaves` in its first slots, hashed level by level: about one hash per leaf, where set() takes 32. */
  static of(leaves) {
    const tree = new _Sparse();
    let row = leaves;
    for (let i = 0; row.length; i++) {
      row.forEach((value, n) => tree.layers[i].set(n, value));
      if (i === 32) break;
      const above = [];
      for (let n = 0; n < row.length; n += 2) above.push(poolTreeNode(row[n], row[n + 1] ?? tree.empty[i]));
      row = above;
    }
    return tree;
  }
};
var Indexed = class _Indexed {
  constructor(kind, under = null) {
    this.kind = kind;
    this.under = under;
    this.first = under ? under.count : 0;
    this.entries = [];
    this.order = [];
    this.linked = /* @__PURE__ */ new Map();
    this.tree = new Sparse(under?.tree);
    if (!under) {
      this.entries.push([0n, 0n, 0]);
      this.order.push(0);
      this.tree.set(0, poolIndexedLeaf(kind, 0n, 0n, 0));
    }
  }
  get count() {
    return this.first + this.entries.length;
  }
  entry(i) {
    return i >= this.first ? this.entries[i - this.first] : this.linked.get(i) ?? this.under.entry(i);
  }
  // The index of the entry with the largest value below `value`, here or under, and the place of `value` in `order`.
  before(value) {
    let at = 0, end = this.order.length;
    while (at < end) {
      const middle = at + end >>> 1;
      if (this.entry(this.order[middle])[0] < value) at = middle + 1;
      else end = middle;
    }
    need(at === this.order.length || this.entry(this.order[at])[0] !== value, "indexed duplicate/range");
    const own2 = at ? this.order[at - 1] : -1, deep = this.under ? this.under.before(value)[0] : -1;
    return [deep >= 0 && (own2 < 0 || this.under.entry(deep)[0] > this.entry(own2)[0]) ? deep : own2, at];
  }
  insert(value) {
    need(value > 0n && this.count < 4294967295, "indexed duplicate/range");
    encodeField(value);
    const [index, at] = this.before(value), [pv, nv, ni] = this.entry(index), next = this.count;
    need(nv === 0n || value < nv, "indexed ordering");
    const predPath = this.tree.path(index);
    if (index >= this.first) this.entries[index - this.first] = [pv, value, next];
    else this.linked.set(index, [pv, value, next]);
    this.tree.set(index, poolIndexedLeaf(this.kind, pv, value, next));
    const emptyPath = this.tree.path(next);
    this.entries.push([value, nv, ni]);
    this.order.splice(at, 0, next);
    this.tree.set(next, poolIndexedLeaf(this.kind, value, nv, ni));
    return c7Cat(c7LE(index, 4), encodeField(pv), encodeField(nv), c7LE(ni, 4), ...predPath, ...emptyPath);
  }
  /** The tree that inserting `values` one after another gives, built at once: sorting links the entries, and the
   * tree is hashed level by level. */
  static of(kind, values) {
    need(values.length < 4294967295 && values.every((v) => typeof v === "bigint" && v > 0n), "indexed duplicate/range");
    const made = new _Indexed(kind), value = (i) => i ? values[i - 1] : 0n, order = Array.from({ length: values.length + 1 }, (_, i) => i);
    order.sort((a, b) => value(a) < value(b) ? -1 : value(a) > value(b) ? 1 : 0);
    const entries = new Array(order.length);
    order.forEach((index, at) => {
      const next = order[at + 1];
      need(next === void 0 || value(next) !== value(index), "indexed duplicate/range");
      entries[index] = [value(index), next === void 0 ? 0n : value(next), next ?? 0];
    });
    made.entries = entries;
    made.order = order;
    made.tree = Sparse.of(entries.map(([v, nv, ni]) => poolIndexedLeaf(kind, v, nv, ni)));
    return made;
  }
};
var C7PublicWorld = class _C7PublicWorld {
  constructor() {
    this.notes = new Sparse();
    this.history = new Sparse();
    this.nfs = new Indexed("nf");
    this.seen = new Indexed("cm");
    this.noteCount = 0;
    this.roots = [];
    this.mode = 0;
  }
  opening() {
    return c7Cat(this.notes.root, this.nfs.tree.root, this.seen.tree.root, c7LE(this.noteCount, 4), c7LE(this.nfs.count, 4), c7LE(this.seen.count, 4), Uint8Array.of(this.mode), this.history.root, c7LE(this.roots.length, 4));
  }
  transition({ form, cms, nfs, rootIndex }) {
    need(C7_FORMS.includes(form), "form");
    const dep = form[0] === "D", join3 = form === "J2", old = this.opening(), parts = [];
    const count = dep || join3 || form === "W_partial_change" ? 1 : form[0] === "T" ? Number(form[1]) : 0;
    need(cms.length === count && nfs.length === (dep ? 0 : join3 ? 2 : 1), "transition shape");
    need(this.mode === Number(form !== "D0"), "mode");
    if (!dep) {
      need(Number.isInteger(rootIndex) && rootIndex >= 0 && rootIndex < this.roots.length, "historical root");
      parts.push(c7LE(rootIndex, 4), ...this.history.path(rootIndex));
    }
    need(new Set(nfs.map(c7Hex)).size === nfs.length, "duplicate nullifiers");
    for (const nf of nfs) parts.push(this.nfs.insert(decodeField(nf)));
    for (const cm of cms) {
      need(this.noteCount <= 4294967293 && decodeField(cm) > 0n, "note capacity/value");
      parts.push(...this.notes.path(this.noteCount));
      this.notes.set(this.noteCount++, cm);
      parts.push(this.seen.insert(decodeField(cm)));
    }
    if (cms.length) {
      need(this.roots.length < 4294967295, "historical capacity");
      parts.push(...this.history.path(this.roots.length));
      this.history.set(this.roots.length, this.notes.root);
      this.roots.push(this.notes.root);
    }
    this.mode = Number(form !== "W_full_no_change");
    const raw = c7Cat(Uint8Array.of(join3 ? 3 : 2, C7_FORMS.indexOf(form)), old, this.opening(), ...dep ? [ZERO] : nfs, ...cms, ...parts);
    need(raw.length <= 15360, "transcript capacity");
    return raw;
  }
  /** The place of a root among the historical ones, the newest looked at first, or -1. */
  historyIndexOf(root) {
    return rootAt(this.roots, root);
  }
  /** A world on top of this one, for a transition that is not confirmed: this one is read and stays as it is. */
  fork() {
    const next = Object.create(_C7PublicWorld.prototype);
    return Object.assign(next, {
      notes: new Sparse(this.notes),
      history: new Sparse(this.history),
      nfs: new Indexed("nf", this.nfs),
      seen: new Indexed("cm", this.seen),
      noteCount: this.noteCount,
      roots: this.roots.slice(),
      mode: this.mode
    });
  }
  /** The world after `events` ({form, cms, nfs} with hex values), built at once and not one transition after
   * another: the same trees for about one hash per leaf, where a transition takes some 200. Nothing is checked of an
   * event but its values: the caller compares the opening with the one of the state. */
  static after(events) {
    const world = new _C7PublicWorld(), cms = [], nfs = [];
    for (const e of events) {
      need(C7_FORMS.includes(e.form) && Array.isArray(e.cms) && Array.isArray(e.nfs), "form");
      cms.push(...e.cms.map(c7Unhex));
      nfs.push(...e.nfs.map(c7Unhex));
    }
    for (let i = 0, n = 0; i < events.length; i++) {
      const made = events[i].cms.length;
      for (let k = 0; k < made; k++, n++) world.notes.set(n, cms[n]);
      if (made) world.roots.push(world.notes.root);
    }
    world.noteCount = cms.length;
    world.history = Sparse.of(world.roots);
    world.nfs = Indexed.of("nf", nfs.map(decodeField));
    world.seen = Indexed.of("cm", cms.map(decodeField));
    world.mode = events.length ? Number(events.at(-1).form !== "W_full_no_change") : 0;
    return world;
  }
};
var BIRTH;
var birth = () => BIRTH ??= c7Hex(new C7PublicWorld().opening());
var rootAt = (roots, root) => {
  for (let i = roots.length - 1; i >= 0; i--) if (roots[i].every((v, k) => v === root[k])) return i;
  return -1;
};
function readC7Packet(raw, { kind = "xna", manifest } = {}) {
  need(kind === "xna", "C7 pools hold XNA");
  c7Manifest(manifest);
  need(raw instanceof Uint8Array && raw.length <= 4800, "packet size");
  let at = 0;
  const take = (n) => {
    need(at + n <= raw.length, "truncated packet");
    const b = raw.slice(at, at + n);
    at += n;
    return b;
  };
  const magic = c7Hex(take(8)), join3 = magic === "4e4336504b540200";
  need(join3 || magic === "4e4336504b540100", "packet version");
  const network = take(32), pool = take(32), op = take(1)[0], count = take(1)[0], operations = ["D", "T1", "T2", "T3", "W", "J2"];
  need(join3 ? op === 5 && count === 7 : op < 5 && count === [5, 6, 7, 8, 8][op], "packet op/count");
  const operation = operations[op];
  const publics = Array.from({ length: count }, () => {
    const b = take(32);
    decodeField(b);
    return b;
  }), proof = take(128), len = take(2), publication = take(len[0] + len[1] * 256), payout = take(take(1)[0]), funding = take(take(1)[0]);
  need(at === raw.length, "trailing packet");
  need(funding.length === (op === 0 ? 36 : 0), "funding");
  const fee = decodeField(publics[op === 5 ? 5 : 4]);
  need(fee <= MAX, "fee range");
  const dep = op === 0, withdraw = op === 4, change = withdraw && decodeField(publics[6]) !== 0n;
  let cms = [], nfs = dep ? [] : join3 ? publics.slice(2, 4) : [publics[2]];
  need(nfs.every((n) => decodeField(n) > 0n) && new Set(nfs.map(c7Hex)).size === nfs.length, "nullifiers");
  if (!withdraw || change) {
    need(publication.length === 4096, "publication size");
    let digest2;
    if (join3) {
      need(c7Hex(publication.slice(0, 2)) === "0301" && publication[98] === 2 && publication.slice(328).every((b) => b === 0), "J2 publication");
      cms = [publication.slice(66, 98)];
      need(nfs.every((n, i) => eq(n, publication.slice(2 + i * 32, 34 + i * 32))) && eq(cms[0], publics[6]), "J2 fields");
      digest2 = poseidonBytes(c7Cat(poseidonBytes(c7Cat(poseidonBytes(text2("NeuraiPoolC6/J2/data")), publication.slice(0, 2048))), publication.slice(2048)));
    } else {
      const p = decodeC7Publication(dep ? "D0" : withdraw ? "T1" : operation, publication);
      cms = p.cms;
      need(dep || eq(p.nf, nfs[0]), "publication nf");
      digest2 = c7PublicationHash(dep ? "D0" : withdraw ? "T1" : operation, publication);
      if (!dep) need(cms.every((cm, i) => eq(cm, publics[withdraw ? 6 : 5 + i])), "publication cm");
    }
    need(eq(digest2, publics[dep ? 2 : withdraw ? 7 : join3 ? 4 : 3]), "publication digest");
  } else need(publication.length === 0 && c7Hex(publics[7]) === "04bf938a28af8bc7ab2810e0adf3cbbb55aa4feb79827feed2722c5123baac15", "no-publication domain");
  if (dep) {
    const amount = decodeField(publics[3]);
    need(amount > 0n && amount <= MAX && amount % QUANTUM === 0n && eq(publics[1], poseidonBytes(c7Cat(text2("NIP045/dep"), c7LE(amount, 8), cms[0]))), "deposit binding");
  }
  need(withdraw ? payout.length === 25 && c7Hex(payout.slice(0, 3)) === "76a914" && c7Hex(payout.slice(-2)) === "88ac" || payout.length === 34 && [82, 83].includes(payout[0]) && payout[1] === 32 : payout.length === 0, "payout shape");
  if (withdraw) {
    const amount = decodeField(publics[3]);
    need(amount > 0n && amount <= MAX && (amount < QUANTUM && !change || amount % QUANTUM === 0n), "withdrawal quantum");
    need(eq(publics[5], poseidonBytes(c7Cat(text2("NeuraiPoolC6/pay"), compact(payout.length), payout))), "payout binding");
  }
  return { network, pool, operation, publics, proof, publication, payout, funding, cms, nfs, fee, packetId: c7Hex(sha2562(c7Cat(c7Cat(text2("NeuraiC6Packet"), Uint8Array.of(join3 ? 2 : 1)), raw))) };
}
function controls(leaves, C) {
  const names = leaves.map((l) => l.form).sort(), map = Object.fromEntries(leaves.map((l) => [l.form, l]));
  need(new Set(names).size === names.length, "duplicate forms");
  function tree(ns) {
    if (ns.length === 1) {
      const s = c7Unhex(map[ns[0]].script);
      return [tagged("NeuraiAuthLeaf", c7Cat(Uint8Array.of(1), compact(s.length), s)), { [ns[0]]: [] }];
    }
    let cut = 1;
    while (cut * 2 < ns.length) cut *= 2;
    const [a, pa] = tree(ns.slice(0, cut)), [b, pb] = tree(ns.slice(cut));
    return [tagged("NeuraiAuthBranch", c7Hex(a) < c7Hex(b) ? c7Cat(a, b) : c7Cat(b, a)), Object.fromEntries([...Object.entries(pa).map(([n, p]) => [n, [...p, b]]), ...Object.entries(pb).map(([n, p]) => [n, [...p, a]])])];
  }
  const [root, paths] = tree(names);
  need(c7Hex(tagged("NeuraiAuthScript", c7Cat(Uint8Array.of(4, 0), root))) === C, "MAST pin");
  return paths;
}
async function buildC7Transaction({ packet, scan, manifest, deployment, funding }) {
  const d = validateC7Deployment(deployment), p = readC7Packet(packet, { manifest });
  need(c7Hex(p.network) === manifest.network && c7Hex(p.pool) === manifest.commitment && manifest.commitment === d.commitment && c7Hex(p.publics[0]) === manifest.context, "instance pins");
  need(manifest.fees?.[p.operation]?.some((f) => String(f) === String(p.fee)), "fee level");
  const vk = c7Unhex(manifest.vks?.[p.operation] ?? "");
  need(vk.length > 0 && c7Hex(sha2562(vk)) === manifest.vk_sha256?.[p.operation], "VK integrity");
  need(birth() === d.anchor.opening, "empty birth");
  need(typeof scan?.opening === "string", "state opening");
  const confirmed = scan.pool ? await scan.pool.publicWorld(scan.opening) : C7PublicWorld.after(scan.events ?? []);
  need(c7Hex(confirmed.opening()) === scan.opening, "state opening");
  const world = confirmed.fork();
  const reserve = BigInt(scan.reserveAtomic);
  need(reserve >= 0n && reserve <= MAX && !!reserve === !!world.mode, "reserve/mode");
  const paths = controls(d.leaves, d.commitment), guard = c7ReserveGuard(manifest), guardScript = c7ReserveScript(manifest), dep = p.operation === "D", withdraw = p.operation === "W";
  const points = [c7Outpoint(scan.statePoint)];
  if (reserve) {
    need(scan.reservePoint === scan.statePoint.split(":")[0] + ":1" && scan.reserveScript === c7Hex(guardScript), "reserve UTXO");
    points.push(c7Outpoint(scan.reservePoint));
  }
  let amount = 0n, left = reserve - p.fee, form = p.operation, rootIndex = null;
  if (dep) {
    amount = decodeField(p.publics[3]);
    left = reserve + amount;
    form = reserve ? "D1" : "D0";
    need(funding && funding.point === point2(p.funding) && BigInt(funding.valueAtomic) === amount + p.fee, "funding binding");
    const s = c7Unhex(funding.script);
    need(s.length === 25 && c7Hex(s.slice(0, 3)) === "76a914" && c7Hex(s.slice(-2)) === "88ac" || s.length === 34 && [82, 83].includes(s[0]) && s[1] === 32, "funding destination");
    points.push(p.funding);
  } else {
    rootIndex = await world.historyIndexOf(p.publics[1]);
    need(rootIndex >= 0, "historical root absent");
    if (withdraw) {
      amount = decodeField(p.publics[3]);
      left = reserve - amount - p.fee;
      need(left > 0n || decodeField(p.publics[6]) === 0n, "full withdrawal change");
      form = left === 0n ? "W_full_no_change" : decodeField(p.publics[6]) !== 0n ? "W_partial_change" : "W_partial_no_change";
    } else need(left > 0n, "transfer reserve");
  }
  need(left >= 0n && left <= MAX && new Set(points.map(c7Hex)).size === points.length, "reserve/prevouts");
  const transcript = await world.transition({ form, cms: p.cms, nfs: p.nfs, rootIndex }), stateScript = c7Cat(c7Unhex(d.anchor.script.slice(0, -66)), poseidonBytes(world.opening()), Uint8Array.of(117));
  const outputs = [{ valueAtomic: "0", script: c7Hex(stateScript) }];
  if (left) outputs.push({ valueAtomic: String(left), script: c7Hex(guardScript) });
  if (withdraw) outputs.push({ valueAtomic: String(amount), script: c7Hex(p.payout) });
  const values = { proof: p.proof, vk, prevouts: c7Cat(...points), nf: p.nfs[0] ?? ZERO, R: p.publics[1], amount: scriptNum(amount), chunk1: p.publication.slice(0, 2048), chunk2: p.publication.slice(2048) };
  for (let i = 0; i < 5; i++) values["tree" + i] = transcript.slice(i * 3072, (i + 1) * 3072);
  const leaf = d.leaves.find((l) => l.form === form);
  need(leaf, "missing leaf");
  const stack = [Uint8Array.of(16), ...leaf.args.map((n) => {
    need(values[n] instanceof Uint8Array, "missing witness argument");
    return values[n];
  }), c7Unhex(leaf.script), c7Cat(Uint8Array.of(1), ...paths[form])];
  const stacks = [stack, ...reserve ? [[Uint8Array.of(0), guard]] : [], ...dep ? [[]] : []], blob = (b) => c7Cat(compact(b.length), b);
  const body = c7Cat(compact(points.length), ...points.map((p2) => c7Cat(p2, Uint8Array.of(0), c7Unhex("ffffffff"))), compact(outputs.length), ...outputs.map((o) => c7Cat(c7LE(o.valueAtomic, 8), blob(c7Unhex(o.script)))));
  const raw = c7Hex(c7Cat(c7LE(3, 4), Uint8Array.of(0, 1), body, ...stacks.map((w) => c7Cat(compact(w.length), ...w.map(blob))), new Uint8Array(4))), tx = readC7RawTransaction(raw);
  return { raw, txid: tx.txid, packetId: p.packetId, poolSequence: Number.isSafeInteger(scan.sequence) ? scan.sequence : null, form, feeAtomic: String(p.fee), amountAtomic: String(amount), reserveAtomic: String(left), inputPoints: tx.inputs.map((i) => ({ txid: i.txid, vout: i.vout })), funding: dep ? { index: points.length - 1, ...funding } : null, intent: c7Intent(raw, d), transcript: c7Hex(transcript) };
}

// src/c7-private-journal.js
var TYPE = "neurai-c6-private-journal-v1";
var hash2 = (v) => typeof v === "string" && /^[0-9a-f]{64}$/.test(v);
var birthOk = (b) => b === void 0 || b === null || Number.isSafeInteger(b?.height) && b.height >= 0 && hash2(b.hash) && Object.keys(b).length === 2;
var fail3 = () => {
  throw Error("C7 private journal: invalid or mismatched history");
};
var C7PrivateJournal = class {
  constructor({ identity, genesis, commitment, read, compareAndSwap, assertLive = () => {
  }, packetOptions = {} }) {
    if (!hash2(genesis) || !hash2(commitment) || !identity || !read || !compareAndSwap) fail3();
    Object.assign(this, { identity, genesis, commitment, read, compareAndSwap, assertLive, packetOptions: structuredClone(packetOptions) });
    this.key = identity.checkpointStoreId() + ":" + genesis + ":" + commitment;
    this.cipher = null;
    this.value = null;
  }
  validate(value) {
    if (value?.type !== TYPE || value.genesis !== this.genesis || value.commitment !== this.commitment || !Number.isSafeInteger(value.revision) || value.revision < 0 || !Array.isArray(value.operations) || value.operations.length > 256 || !birthOk(value.birth) || JSON.stringify(value).length > 4e6) fail3();
    const ids = /* @__PURE__ */ new Set();
    for (const op of value.operations) {
      if (!hash2(op.id) || ids.has(op.id) || !["deposit", "transfer", "withdraw", "join"].includes(op.action) || !["draft", "prepared"].includes(op.phase) || !Array.isArray(op.resources) || op.resources.length > 2) fail3();
      ids.add(op.id);
      for (const r of op.resources) if (!hash2(r.cm) || !hash2(r.nf)) fail3();
      if (op.funding && !/^[0-9a-f]{64}:[0-9]+$/.test(op.funding)) fail3();
      if (op.phase === "prepared") {
        if (!hash2(op.packetId) || !op.proof || !Array.isArray(op.publicSignals) || !op.transaction) fail3();
        const p = readC7Packet(c7Unhex(op.packet), this.packetOptions);
        if (p.packetId !== op.packetId || c7Hex(p.network) !== this.genesis || c7Hex(p.pool) !== this.commitment) fail3();
      }
    }
    return value;
  }
  /** Opens the history kept in the store, or the encrypted backup when there is none, or with `create` a new one.
   * `birth` ({height, hash}) goes into a new history only: the block the application made the wallet words after. */
  async open({ create = false, backup, birth: birth2 = null } = {}) {
    if (!birthOk(birth2)) throw Error("C7 private journal: birth block");
    this.assertLive();
    const cipher = await this.read(this.key);
    this.assertLive();
    if (cipher !== null) {
      if (backup) throw Error("C7 private journal: refusing to replace existing history");
      this.value = this.validate(this.identity.openCheckpoint(cipher));
      this.cipher = cipher;
      return;
    }
    if (backup) {
      this.value = this.validate(this.identity.openCheckpoint(backup));
      this.cipher = null;
      await this.write(this.value);
      return;
    }
    if (!create) throw Error("C6 private journal missing: restore the encrypted backup or explicitly create a new history");
    this.cipher = null;
    await this.write({ type: TYPE, genesis: this.genesis, commitment: this.commitment, revision: 0, issued: 0, operations: [], ...birth2 ? { birth: { height: birth2.height, hash: birth2.hash } } : {} });
  }
  async reload() {
    this.assertLive();
    const cipher = await this.read(this.key);
    this.assertLive();
    if (cipher === null) throw Error("C7 private journal disappeared; restore history before operating");
    this.value = this.validate(this.identity.openCheckpoint(cipher));
    this.cipher = cipher;
    return this.value;
  }
  async write(value) {
    this.assertLive();
    this.validate(value);
    const replacement = this.identity.sealCheckpoint(value), expected = this.cipher;
    const changed = await this.compareAndSwap(this.key, expected, replacement);
    this.assertLive();
    if (!changed) throw Error("C7 private journal changed in another tab; rescan before retrying");
    this.cipher = replacement;
    this.value = structuredClone(value);
  }
  async edit(fn) {
    await this.reload();
    const value = structuredClone(this.value);
    fn(value);
    value.revision++;
    await this.write(value);
  }
  reservations() {
    if (!this.value) throw Error("C7 private journal must be opened");
    return this.value.operations.filter((o) => !o.outcome).flatMap((o) => o.resources);
  }
  async reserve({ action, resources, funding }) {
    const id = c7Hex(sha2562(crypto.getRandomValues(new Uint8Array(32))));
    await this.edit((v) => {
      const live = v.operations.filter((o) => !o.outcome);
      if (live.some((o) => resources.some((r) => o.resources.some((s) => s.cm === r.cm || s.nf === r.nf)) || funding && o.funding === funding)) throw Error("C7 private journal: note or funding coin already reserved");
      v.operations.push({ id, action, phase: "draft", resources: structuredClone(resources), ...funding ? { funding } : {}, attempts: [] });
    });
    return id;
  }
  async prepared(id, result) {
    await this.edit((v) => {
      const op = v.operations.find((o) => o.id === id);
      if (!op || op.phase !== "draft") fail3();
      Object.assign(op, { phase: "prepared", packet: c7Hex(result.packet), packetId: result.packetId, proof: result.proof, publicSignals: result.publicSignals, transaction: result.transaction });
      const since = result.transaction?.poolSequence;
      if (Number.isSafeInteger(since) && since >= 0) op.since = since;
    });
  }
  async releaseDraft(id) {
    await this.edit((v) => {
      const i = v.operations.findIndex((o) => o.id === id);
      if (i < 0 || v.operations[i].phase !== "draft") throw Error("An exposed C7 packet cannot be cancelled locally");
      v.operations.splice(i, 1);
    });
  }
  /** Marks each operation confirmed, conflicted (a note it spends was spent by another transition) or pending, from
   * a scan of the pool (scanC7Pool). */
  async reconcile(scan) {
    const stale = /* @__PURE__ */ Symbol("stale");
    for (let attempt = 0; ; attempt++) {
      const found = /* @__PURE__ */ new Map(), slot = (op) => op.id + "/" + (op.packetId ?? "");
      for (const op of (await this.reload()).operations) {
        const from = Number.isSafeInteger(op.since) ? op.since : 0;
        let confirmed = null, spent = false;
        if (op.transaction) {
          const p = readC7Packet(c7Unhex(op.packet), this.packetOptions);
          confirmed = await scan.transitionWith({ nfs: p.nfs.map(c7Hex), cms: p.cms.map(c7Hex), from });
        }
        if (!confirmed) {
          for (const r of op.resources) if (await scan.spentNullifier(r.nf, { from })) {
            spent = true;
            break;
          }
        }
        found.set(slot(op), { confirmed, spent });
        this.assertLive();
      }
      try {
        await this.edit((v) => {
          for (const op of v.operations) {
            const f = found.get(slot(op));
            if (!f) throw stale;
            const before = op.outcome === "confirmed" ? op.confirmedBy ?? null : null;
            op.outcome = f.confirmed ? "confirmed" : f.spent ? "conflicted" : null;
            op.confirmedBy = f.confirmed ? f.confirmed.txid ?? before : null;
          }
        });
        return;
      } catch (e) {
        if (e !== stale || attempt >= 3) throw e;
      }
    }
  }
  operation(id) {
    const op = this.value?.operations.find((o) => o.id === id);
    if (!op || op.phase !== "prepared" || op.outcome) throw Error("C7 operation is unavailable or already confirmed");
    return structuredClone(op);
  }
  summaries() {
    return this.value.operations.map((o) => ({ id: o.id, action: o.action, phase: o.phase, outcome: o.outcome ?? null, confirmedBy: o.confirmedBy ?? null, txid: o.signed?.txid ?? o.transaction?.txid ?? null }));
  }
  /** The block the wallet words were made after ({height, hash}), or null when the history does not know it. */
  get birth() {
    return this.value?.birth ? { ...this.value.birth } : null;
  }
  /** Forgets the birth block: the notes of the wallet are looked for in the whole pool history again. */
  async forgetBirth() {
    await this.edit((v) => {
      delete v.birth;
    });
  }
  backup() {
    if (!this.cipher) throw Error("C7 journal not open");
    return { type: TYPE, genesis: this.genesis, commitment: this.commitment, cipher: this.cipher };
  }
};

// src/c7-pool-tree.js
var C7_SUBTREE_HEIGHT = 10;
var C7_SUBTREE_LEAVES = 1 << C7_SUBTREE_HEIGHT;
var SUB = C7_SUBTREE_LEAVES;
var need2 = (ok, why) => {
  if (!ok) throw Error("C7 pool tree: " + why);
};
var EMPTY2;
function c7EmptyRoots() {
  if (!EMPTY2) {
    EMPTY2 = [new Uint8Array(32)];
    for (let i = 0; i < 32; i++) EMPTY2.push(poolTreeNode(EMPTY2[i], EMPTY2[i]));
  }
  return EMPTY2;
}
var C7Values = class {
  constructor(bytes6 = new Uint8Array(0), count = bytes6.length / 32) {
    this.bytes = bytes6;
    this.count = count;
  }
  at(i) {
    return this.bytes.subarray(32 * i, 32 * i + 32);
  }
  push(value) {
    if (32 * (this.count + 1) > this.bytes.length) {
      const next = new Uint8Array(Math.max(1024, 2 * this.bytes.length, 32 * (this.count + 1)));
      next.set(this.bytes.subarray(0, 32 * this.count));
      this.bytes = next;
    }
    this.bytes.set(value, 32 * this.count++);
  }
  append(values) {
    const n = values.length / 32;
    if (32 * (this.count + n) > this.bytes.length) {
      const next = new Uint8Array(Math.max(1024, 2 * this.bytes.length, 32 * (this.count + n)));
      next.set(this.bytes.subarray(0, 32 * this.count));
      this.bytes = next;
    }
    this.bytes.set(values, 32 * this.count);
    this.count += n;
  }
  truncate(count) {
    need2(count <= this.count, "truncate");
    this.count = count;
  }
  range(from, to) {
    return this.bytes.subarray(32 * from, 32 * to);
  }
  get used() {
    return this.bytes.subarray(0, 32 * this.count);
  }
};
function c7SubtreeLevels(leaves) {
  const E = c7EmptyRoots(), levels = [leaves];
  let row = leaves, width = leaves.length / 32;
  need2(width >= 1 && width <= SUB && Number.isInteger(width), "subtree width");
  for (let level = 0; level < C7_SUBTREE_HEIGHT; level++) {
    const above = Math.ceil(width / 2), next = new Uint8Array(32 * above);
    for (let k = 0; k < above; k++) {
      const left = row.subarray(64 * k, 64 * k + 32), right = 2 * k + 1 < width ? row.subarray(64 * k + 32, 64 * k + 64) : E[level];
      next.set(poolTreeNode(left, right), 32 * k);
    }
    levels.push(next);
    row = next;
    width = above;
  }
  return levels;
}
var C7AppendTree = class _C7AppendTree {
  /** `frontier` is {count, ommers}: for each set bit L of count, from the lowest, the root of the complete subtree of
   * 2^L leaves to the left of the next leaf. `caps` holds the roots of the complete subtrees of 1024 leaves from
   * subtree `capsFrom` on (all of them by default). With `capsFrom` above 0 the older roots are not loaded: the
   * tree appends and gives its root, and loadCaps() completes it before it gives a path. */
  constructor(frontier = { count: 0, ommers: [] }, caps = new C7Values(), capsFrom = 0) {
    need2(Number.isSafeInteger(frontier.count) && frontier.count >= 0 && frontier.count < 2 ** 32, "frontier count");
    this.count = frontier.count;
    this.left = new Array(33);
    let n = this.count, k = 0;
    for (let level = 0; level < 32; level++, n = Math.floor(n / 2)) if (n % 2) {
      need2(frontier.ommers[k]?.length === 32, "frontier node");
      this.left[level] = frontier.ommers[k++];
    }
    need2(k === frontier.ommers.length, "frontier shape");
    const complete = Math.floor(this.count / SUB);
    need2(caps instanceof C7Values && Number.isSafeInteger(capsFrom) && capsFrom >= 0 && capsFrom <= complete && caps.count >= complete - capsFrom, "subtree roots");
    this.capsFrom = capsFrom;
    this.caps = new C7Values(caps.bytes.slice(0, 32 * (complete - capsFrom)), complete - capsFrom);
    this.upper = null;
  }
  get capsLoaded() {
    return this.capsFrom === 0;
  }
  /** Gives the roots of the subtrees before the ones this tree has: `all` from subtree 0, at least up to here. */
  loadCaps(all) {
    if (this.capsFrom === 0) return;
    need2(all instanceof C7Values && all.count >= this.capsFrom, "subtree roots");
    const merged = new C7Values(new Uint8Array(32 * (this.capsFrom + this.caps.count)), 0);
    merged.append(all.range(0, this.capsFrom));
    merged.append(this.caps.used);
    this.caps = merged;
    this.capsFrom = 0;
    this.upper = null;
  }
  /** The tree with `count` leaves, from the roots of its complete subtrees and the leaves of the last one. */
  static async at(count, caps, leaves) {
    const complete = Math.floor(count / SUB), rest = count - complete * SUB;
    need2(caps instanceof C7Values && caps.count >= complete, "subtree roots");
    const top = new _C7AppendTree();
    for (let i = 0; i < complete; i++) top.append(caps.at(i));
    const low = new _C7AppendTree();
    if (rest) {
      const values = await leaves(complete * SUB, count);
      need2(values.length === 32 * rest, "subtree leaves");
      for (let i = 0; i < rest; i++) low.append(values.subarray(32 * i, 32 * i + 32));
    }
    const ommers = [];
    for (let level = 0; level < 32; level++) {
      const bit = Math.floor(count / 2 ** level) % 2;
      if (bit) ommers.push(level < C7_SUBTREE_HEIGHT ? low.left[level] : top.left[level - C7_SUBTREE_HEIGHT]);
    }
    return new _C7AppendTree({ count, ommers }, caps, 0);
  }
  get frontier() {
    const ommers = [];
    for (let level = 0, n = this.count; level < 32; level++, n = Math.floor(n / 2)) if (n % 2) ommers.push(this.left[level]);
    return { count: this.count, ommers };
  }
  /** Another tree at the same point, that appends without changing this one. */
  copy() {
    return new _C7AppendTree(this.frontier, this.caps, this.capsFrom);
  }
  /** The roots of the complete subtrees, from subtree `capsFrom`. */
  get subtreeRoots() {
    return this.caps;
  }
  append(leaf) {
    need2(leaf instanceof Uint8Array && leaf.length === 32 && this.count < 4294967295, "append");
    let node = leaf, n = this.count, level = 0;
    for (; ; ) {
      if (level === C7_SUBTREE_HEIGHT) this.caps.push(node);
      if (n % 2 === 0) {
        this.left[level] = node;
        break;
      }
      node = poolTreeNode(this.left[level], node);
      this.left[level] = void 0;
      n = (n - 1) / 2;
      level++;
    }
    this.count++;
  }
  get root() {
    const E = c7EmptyRoots();
    let node = null;
    for (let level = 0, n = this.count; level < 32; level++, n = Math.floor(n / 2)) {
      if (n % 2) node = poolTreeNode(this.left[level], node ?? E[level]);
      else if (node) node = poolTreeNode(node, E[level]);
    }
    return node ?? E[32];
  }
  /** The path of the next leaf, the first empty slot: left subtrees and empty ones. */
  nextPath() {
    const E = c7EmptyRoots(), path = [];
    for (let level = 0, n = this.count; level < 32; level++, n = Math.floor(n / 2)) path.push(n % 2 ? this.left[level] : E[level]);
    return path;
  }
  /** The levels above the subtrees when the tree had `count` leaves: subtree roots, and the root of the last subtree
   * while it was not complete. `lastRoot` is that root when the caller has it. */
  async #levelsAt(count, leaves, lastRoot) {
    need2(this.capsFrom === 0, "subtree roots not loaded");
    if (this.upper?.count === count) return this.upper.levels;
    const E = c7EmptyRoots(), complete = Math.floor(count / SUB);
    let row = this.caps.range(0, complete).slice(), width = complete;
    if (count % SUB) {
      const root = lastRoot ?? c7SubtreeLevels(await leaves(complete * SUB, count))[C7_SUBTREE_HEIGHT];
      const grown = new Uint8Array(row.length + 32);
      grown.set(row);
      grown.set(root, row.length);
      row = grown;
      width++;
    }
    const levels = [row];
    for (let level = C7_SUBTREE_HEIGHT; level < 32; level++) {
      const above = Math.ceil(width / 2), next = new Uint8Array(32 * above);
      for (let k = 0; k < above; k++) next.set(poolTreeNode(row.subarray(64 * k, 64 * k + 32), 2 * k + 1 < width ? row.subarray(64 * k + 32, 64 * k + 64) : E[level]), 32 * k);
      levels.push(next);
      row = next;
      width = above;
    }
    this.upper = { count, levels };
    return levels;
  }
  /** The path of leaf `index` in the tree as it was with `count` leaves, and its root then. `leaves(from, to)` gives
   * the leaves in [from, to) as 32-byte values one after another; it is asked for at most two subtrees. */
  async pathAt(index, count, leaves) {
    need2(Number.isSafeInteger(index) && index >= 0 && index < count && count <= this.count, "leaf position");
    const E = c7EmptyRoots(), s = Math.floor(index / SUB), from = s * SUB, to = Math.min(count, from + SUB);
    const own2 = await leaves(from, to);
    need2(own2 instanceof Uint8Array && own2.length === 32 * (to - from), "subtree leaves");
    const inner = c7SubtreeLevels(own2), path = [];
    for (let level = 0, i = index - from; level < C7_SUBTREE_HEIGHT; level++, i = Math.floor(i / 2)) {
      const sibling = i ^ 1, row = inner[level];
      path.push(32 * sibling < row.length ? row.slice(32 * sibling, 32 * sibling + 32) : E[level]);
    }
    const last = Math.floor((count - 1) / SUB), levels = await this.#levelsAt(count, leaves, s === last && count % SUB ? inner[C7_SUBTREE_HEIGHT] : void 0);
    for (let level = C7_SUBTREE_HEIGHT, p = s; level < 32; level++, p = Math.floor(p / 2)) {
      const sibling = p ^ 1, row = levels[level - C7_SUBTREE_HEIGHT];
      path.push(32 * sibling < row.length ? row.slice(32 * sibling, 32 * sibling + 32) : E[level]);
    }
    return { path, root: levels[32 - C7_SUBTREE_HEIGHT].slice(0, 32) };
  }
};

// src/c7-pool-format.js
var C7_COMPACT_FORMAT = "c7-compact-v2";
var C7_COMPACT_FORMAT_V1 = "c7-compact-v1";
var C7_POOL_FORMS = ["D0", "D1", "T1", "T2", "T3", "W_partial_no_change", "W_partial_change", "W_full_no_change", "J2"];
var C7_FORM_CREATED = Uint8Array.of(1, 1, 1, 2, 3, 0, 1, 0, 1);
var C7_FORM_SPENT = Uint8Array.of(0, 0, 1, 1, 1, 1, 1, 1, 2);
var C7_OPENING_BYTES = 145;
var C7_MAX_ROW_BYTES = 1 + 4 + 32 + 3 * 32 + 32 + 3 * C7_COMPACT_RECORD_BYTES;
var RECORD = C7_COMPACT_RECORD_BYTES;
var ascii2 = (text4) => Uint8Array.from(text4, (c) => c.charCodeAt(0));
var MAGIC = { state: ascii2("NPS2"), records: ascii2("NPR2"), index: ascii2("NPX1"), caps: ascii2("NPK1"), tail: ascii2("NPT1") };
var ZERO32 = new Uint8Array(32);
function c7PoolFail(why) {
  throw Error("C7 pool data: " + why);
}
var demand2 = (ok, why) => {
  if (!ok) c7PoolFail(why);
};
var c7HexOf = (b) => {
  let s = "";
  for (let i = 0; i < b.length; i++) s += (b[i] < 16 ? "0" : "") + b[i].toString(16);
  return s;
};
function c7BytesOf(text4, length) {
  demand2(typeof text4 === "string" && text4.length % 2 === 0 && /^[0-9a-f]*$/.test(text4) && (length === void 0 || text4.length === 2 * length), "canonical hex");
  const out = new Uint8Array(text4.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(text4.substr(2 * i, 2), 16);
  return out;
}
var shown = (b) => c7HexOf(b.slice().reverse());
var serialized = (id) => c7BytesOf(id, 32).reverse();
var c7Sha256Hex = (bytes6) => c7HexOf(sha2562(bytes6));
var isHash = (v) => typeof v === "string" && /^[0-9a-f]{64}$/.test(v);
function canonical2(b, at) {
  if (b[at] < 48) return true;
  try {
    decodeField(b.subarray(at, at + 32));
    return true;
  } catch {
    return false;
  }
}
function nonzero(b, at) {
  for (let i = at; i < at + 32; i++) if (b[i]) return true;
  return false;
}
var sameBytes = (a, ai, b, bi, n) => {
  for (let i = 0; i < n; i++) if (a[ai + i] !== b[bi + i]) return false;
  return true;
};
var C7Writer = class {
  constructor(size = 1024) {
    this.bytes = new Uint8Array(size);
    this.length = 0;
  }
  #room(n) {
    if (this.length + n <= this.bytes.length) return;
    const next = new Uint8Array(Math.max(this.bytes.length * 2, this.length + n));
    next.set(this.bytes.subarray(0, this.length));
    this.bytes = next;
  }
  put(b) {
    this.#room(b.length);
    this.bytes.set(b, this.length);
    this.length += b.length;
    return this;
  }
  u8(n) {
    this.#room(1);
    this.bytes[this.length++] = n;
    return this;
  }
  u16(n) {
    this.#room(2);
    this.bytes[this.length++] = n & 255;
    this.bytes[this.length++] = n >>> 8 & 255;
    return this;
  }
  u32(n) {
    demand2(Number.isSafeInteger(n) && n >= 0 && n <= 4294967295, "uint32");
    this.#room(4);
    const b = this.bytes, at = this.length;
    b[at] = n & 255;
    b[at + 1] = n >>> 8 & 255;
    b[at + 2] = n >>> 16 & 255;
    b[at + 3] = n >>> 24;
    this.length += 4;
    return this;
  }
  done() {
    return this.bytes.slice(0, this.length);
  }
};
var C7Reader = class {
  constructor(bytes6, what) {
    this.b = bytes6;
    this.at = 0;
    this.what = what;
    this.view = new DataView(bytes6.buffer, bytes6.byteOffset, bytes6.byteLength);
  }
  need(n) {
    demand2(this.at + n <= this.b.length, this.what + " truncated");
  }
  u8() {
    this.need(1);
    return this.b[this.at++];
  }
  u16() {
    this.need(2);
    const v = this.view.getUint16(this.at, true);
    this.at += 2;
    return v;
  }
  u32() {
    this.need(4);
    const v = this.view.getUint32(this.at, true);
    this.at += 4;
    return v;
  }
  take(n) {
    this.need(n);
    const v = this.b.subarray(this.at, this.at + n);
    this.at += n;
    return v;
  }
  magic(m) {
    demand2(sameBytes(this.take(m.length), 0, m, 0, m.length), this.what + " magic");
  }
  end() {
    demand2(this.at === this.b.length, this.what + " length");
  }
};
function c7RowShape(f, format = C7_COMPACT_FORMAT) {
  const created = C7_FORM_CREATED[f], spent = C7_FORM_SPENT[f], head = f < 2 ? 1 : 5;
  const before = head + 32 * (spent + created), state = before + (format === C7_COMPACT_FORMAT && created ? 32 : 0);
  return { created, spent, head, before, state, full: state + RECORD * created };
}
function decodeC7CompactRow(row, format = C7_COMPACT_FORMAT, { records = true } = {}) {
  demand2(format === C7_COMPACT_FORMAT || format === C7_COMPACT_FORMAT_V1, "compact row format");
  demand2(row instanceof Uint8Array && row.length >= 1 && row[0] < C7_POOL_FORMS.length, "compact row form");
  const f = row[0], s = c7RowShape(f, format);
  demand2(row.length === (records ? s.full : s.state), "compact row length");
  let at = s.head;
  const take = (n) => row.slice(at, at += n), list = (count, n) => Array.from({ length: count }, () => take(n));
  const rootIndex = f < 2 ? null : new DataView(row.buffer, row.byteOffset, row.byteLength).getUint32(1, true);
  const nfs = list(s.spent, 32), cms = list(s.created, 32), noteRoot = s.state > s.before ? take(32) : null;
  demand2([...nfs, ...cms].every((v) => canonical2(v, 0) && nonzero(v, 0)) && (!noteRoot || canonical2(noteRoot, 0)), "compact row values");
  demand2(s.spent < 2 || !sameBytes(nfs[0], 0, nfs[1], 0, 32), "compact row nullifiers");
  return { form: C7_POOL_FORMS[f], rootIndex, nfs, cms, noteRoot, records: records ? list(s.created, RECORD) : null };
}
function encodeC7CompactRow(row, { records = true, format = C7_COMPACT_FORMAT } = {}) {
  const f = typeof row.form === "number" ? row.form : C7_POOL_FORMS.indexOf(row.form), s = c7RowShape(f, format), w = new C7Writer(s.full);
  demand2(f >= 0 && row.nfs.length === s.spent && row.cms.length === s.created, "row shape");
  w.u8(f);
  if (f >= 2) w.u32(row.rootIndex);
  for (const v of [...row.nfs, ...row.cms]) w.put(v);
  if (s.state > s.before) {
    demand2(row.noteRoot?.length === 32, "row note root");
    w.put(row.noteRoot);
  }
  if (records) {
    demand2(row.records?.length === s.created, "row records");
    for (const r of row.records) {
      demand2(r.length === RECORD, "row record");
      w.put(r);
    }
  }
  return w.done();
}
var C7RowColumns = class {
  constructor(count) {
    this.count = count;
    this.forms = new Uint8Array(count);
    this.rootIndexes = new Uint32Array(count);
    this.nfEnd = new Uint32Array(count);
    this.cmEnd = new Uint32Array(count);
    this.rootEnd = new Uint32Array(count);
    this.nfs = null;
    this.cms = null;
    this.roots = null;
  }
  nfsOf(i) {
    return [i ? this.nfEnd[i - 1] : 0, this.nfEnd[i]];
  }
  cmsOf(i) {
    return [i ? this.cmEnd[i - 1] : 0, this.cmEnd[i]];
  }
  /** Row `i` as values: form name, rootIndex (null in a deposit), nullifiers, commitments and note root. */
  row(i) {
    const [n0, n1] = this.nfsOf(i), [c0, c1] = this.cmsOf(i), r = i ? this.rootEnd[i - 1] : 0;
    const slice = (b, a, z) => Array.from({ length: z - a }, (_, k) => b.slice(32 * (a + k), 32 * (a + k + 1)));
    return {
      form: C7_POOL_FORMS[this.forms[i]],
      rootIndex: this.forms[i] < 2 ? null : this.rootIndexes[i],
      nfs: slice(this.nfs, n0, n1),
      cms: slice(this.cms, c0, c1),
      noteRoot: this.rootEnd[i] > r ? this.roots.slice(32 * r, 32 * r + 32) : null
    };
  }
  get nfCount() {
    return this.count ? this.nfEnd[this.count - 1] : 0;
  }
  get cmCount() {
    return this.count ? this.cmEnd[this.count - 1] : 0;
  }
  get rootCount() {
    return this.count ? this.rootEnd[this.count - 1] : 0;
  }
};
function readStateRows(r, count) {
  const columns = new C7RowColumns(count), start = r.at, b = r.b;
  let nfs = 0, cms = 0, roots = 0;
  for (let i = 0; i < count; i++) {
    r.need(1);
    const f = b[r.at];
    demand2(f < C7_POOL_FORMS.length, "row form");
    const s = c7RowShape(f);
    r.need(s.state);
    columns.forms[i] = f;
    columns.rootIndexes[i] = f < 2 ? 4294967295 : r.view.getUint32(r.at + 1, true);
    nfs += s.spent;
    cms += s.created;
    roots += s.created ? 1 : 0;
    columns.nfEnd[i] = nfs;
    columns.cmEnd[i] = cms;
    columns.rootEnd[i] = roots;
    r.at += s.state;
  }
  columns.nfs = new Uint8Array(32 * nfs);
  columns.cms = new Uint8Array(32 * cms);
  columns.roots = new Uint8Array(32 * roots);
  let at = start, n = 0, c = 0, k = 0;
  for (let i = 0; i < count; i++) {
    const s = c7RowShape(b[at]);
    at += s.head;
    for (let j = 0; j < s.spent; j++, at += 32, n++) {
      demand2(canonical2(b, at) && nonzero(b, at), "row nullifier");
      columns.nfs.set(b.subarray(at, at + 32), 32 * n);
    }
    if (s.spent === 2) demand2(!sameBytes(b, at - 64, b, at - 32, 32), "row nullifiers");
    for (let j = 0; j < s.created; j++, at += 32, c++) {
      demand2(canonical2(b, at) && nonzero(b, at), "row commitment");
      columns.cms.set(b.subarray(at, at + 32), 32 * c);
    }
    if (s.created) {
      demand2(canonical2(b, at), "row note root");
      columns.roots.set(b.subarray(at, at + 32), 32 * k++);
      at += 32;
    }
  }
  return columns;
}
function writeStateRows(w, columns, from = 0, to = columns.count) {
  for (let i = from; i < to; i++) {
    const f = columns.forms[i], [n0, n1] = columns.nfsOf(i), [c0, c1] = columns.cmsOf(i), r = i ? columns.rootEnd[i - 1] : 0;
    w.u8(f);
    if (f >= 2) w.u32(columns.rootIndexes[i]);
    w.put(columns.nfs.subarray(32 * n0, 32 * n1)).put(columns.cms.subarray(32 * c0, 32 * c1));
    if (columns.rootEnd[i] > r) w.put(columns.roots.subarray(32 * r, 32 * r + 32));
  }
}
function decodeC7StatePart(bytes6) {
  demand2(bytes6 instanceof Uint8Array, "state part bytes");
  const r = new C7Reader(bytes6, "state part");
  r.magic(MAGIC.state);
  const format = String.fromCharCode(...r.take(r.u8()));
  demand2(format === C7_COMPACT_FORMAT, "state part format " + format);
  const poolId = shown(r.take(32)), index = r.u32(), previous = c7HexOf(r.take(32)), opening = r.take(C7_OPENING_BYTES).slice(), count = r.u32();
  demand2(count >= 1 && count <= 65536, "state part rows");
  const columns = readStateRows(r, count);
  r.end();
  return { format, poolId, index, previous, opening, columns };
}
function encodeC7StatePart({ poolId, index, previous, opening, columns, from = 0, to = columns.count }) {
  demand2(opening instanceof Uint8Array && opening.length === C7_OPENING_BYTES && isHash(previous), "state part header");
  const name = ascii2(C7_COMPACT_FORMAT), w = new C7Writer(256 + 120 * (to - from));
  w.put(MAGIC.state).u8(name.length).put(name).put(serialized(poolId)).u32(index).put(c7BytesOf(previous, 32)).put(opening).u32(to - from);
  writeStateRows(w, columns, from, to);
  return w.done();
}
function decodeC7RecordsPart(bytes6) {
  demand2(bytes6 instanceof Uint8Array, "records part bytes");
  const r = new C7Reader(bytes6, "records part");
  r.magic(MAGIC.records);
  const poolId = shown(r.take(32)), index = r.u32(), state = c7HexOf(r.take(32)), count = r.u32();
  demand2(count >= 1 && count <= 65536, "records part rows");
  const heights = new Uint32Array(count), txids = new Array(count), recordEnd = new Uint32Array(count);
  let total = 0;
  const start = r.at;
  for (let i = 0; i < count; i++) {
    heights[i] = r.u32();
    txids[i] = shown(r.take(32));
    const n = r.u8();
    demand2(n <= 3, "records part count");
    r.take(RECORD * n);
    total += n;
    recordEnd[i] = total;
  }
  r.end();
  const records = new Uint8Array(RECORD * total);
  for (let i = 0, at = start, k = 0; i < count; i++) {
    const n = recordEnd[i] - (i ? recordEnd[i - 1] : 0);
    at += 37;
    records.set(bytes6.subarray(at, at + RECORD * n), RECORD * k);
    at += RECORD * n;
    k += n;
  }
  return { poolId, index, state, count, heights, txids, recordEnd, records };
}
function c7CheckDescriptor(c, index) {
  demand2(c && c.index === index && isHash(c.state) && (c.records === null || isHash(c.records)) && Number.isSafeInteger(c.first_height) && Number.isSafeInteger(c.last_height) && c.first_height >= 0 && c.last_height >= c.first_height && c.last_height <= 4294967295 && isHash(c.last_block), "chunk descriptor");
  return { index: c.index, state: c.state, records: c.records, first_height: c.first_height, last_height: c.last_height, last_block: c.last_block };
}
function encodeC7Frontier(w, frontier) {
  const bits = popcount(frontier.count);
  demand2(frontier.ommers.length === bits, "frontier shape");
  w.u32(frontier.count);
  for (const o of frontier.ommers) w.put(o);
}
function decodeC7Frontier(r) {
  const count = r.u32(), ommers = [];
  for (let i = popcount(count); i > 0; i--) {
    const o = r.take(32).slice();
    demand2(canonical2(o, 0), "frontier node");
    ommers.push(o);
  }
  return { count, ommers };
}
function popcount(n) {
  let c = 0;
  for (; n; n = Math.floor(n / 2)) c += n & 1;
  return c;
}
function encodeC7ChunkIndex({ poolId, size, chunks }) {
  const w = new C7Writer(48 + 128 * chunks.length);
  w.put(MAGIC.index).put(serialized(poolId)).u32(size).u32(chunks.length);
  for (const c of chunks) {
    w.put(c7BytesOf(c.state, 32)).put(c.records ? c7BytesOf(c.records, 32) : ZERO32).u32(c.first_height).u32(c.last_height).put(c7BytesOf(c.last_block, 32));
    w.u32(c.start.notes).u32(c.start.nfs).u32(c.start.seen).u32(c.start.history).u32(c.start.sequence).u8(c.start.mode);
  }
  return w.done();
}
function decodeC7ChunkIndex(bytes6) {
  const r = new C7Reader(bytes6, "chunk index");
  r.magic(MAGIC.index);
  const poolId = shown(r.take(32)), size = r.u32(), count = r.u32(), chunks = [];
  demand2(size >= 1 && size <= 65536, "chunk index size");
  for (let index = 0; index < count; index++) {
    const state = c7HexOf(r.take(32)), records = r.take(32), first_height = r.u32(), last_height = r.u32(), last_block = c7HexOf(r.take(32));
    const start = { notes: r.u32(), nfs: r.u32(), seen: r.u32(), history: r.u32(), sequence: r.u32(), mode: r.u8() };
    demand2(start.sequence === index * size && start.mode < 2, "chunk index start");
    chunks.push({ ...c7CheckDescriptor({ index, state, records: nonzero(records, 0) ? c7HexOf(records) : null, first_height, last_height, last_block }, index), start });
  }
  r.end();
  return { poolId, size, chunks };
}
function encodeC7Caps({ notes, history }) {
  const w = new C7Writer(16 + notes.length + history.length);
  w.put(MAGIC.caps).u32(notes.length / 32).put(notes).u32(history.length / 32).put(history);
  return w.done();
}
function decodeC7Caps(bytes6) {
  const r = new C7Reader(bytes6, "subtree roots");
  r.magic(MAGIC.caps);
  const notes = r.take(32 * r.u32()).slice(), history = r.take(32 * r.u32()).slice();
  r.end();
  return { notes, history };
}
function encodeC7TailPiece({ poolId, first, rows, end }) {
  const w = new C7Writer(256 + 180 * rows.length);
  w.put(MAGIC.tail).put(serialized(poolId)).u32(first).u32(rows.length);
  for (const row of rows) {
    w.u32(row.height).put(row.block ? c7BytesOf(row.block, 32) : ZERO32).put(serialized(row.txid));
    w.put(encodeC7CompactRow(row, { records: false }));
  }
  encodeC7Frontier(w, end.notes);
  encodeC7Frontier(w, end.history);
  w.u32(end.nfs).u32(end.seen).u8(end.mode);
  return w.done();
}
function decodeC7TailPiece(bytes6) {
  const r = new C7Reader(bytes6, "tail piece");
  r.magic(MAGIC.tail);
  const poolId = shown(r.take(32)), first = r.u32(), count = r.u32(), rows = [];
  demand2(count >= 1 && count <= 1 << 20, "tail piece rows");
  for (let i = 0; i < count; i++) {
    const height = r.u32(), hash3 = r.take(32), block2 = nonzero(hash3, 0) ? c7HexOf(hash3) : null, txid = shown(r.take(32));
    r.need(1);
    const f = r.b[r.at];
    demand2(f < C7_POOL_FORMS.length, "tail piece form");
    const row = decodeC7CompactRow(r.take(c7RowShape(f).state), C7_COMPACT_FORMAT, { records: false });
    demand2(row.cms.length === 0 || row.noteRoot, "tail piece note root");
    rows.push({ height, block: block2, txid, form: row.form, rootIndex: row.rootIndex, nfs: row.nfs, cms: row.cms, noteRoot: row.noteRoot });
  }
  const end = { notes: decodeC7Frontier(r), history: decodeC7Frontier(r), nfs: r.u32(), seen: r.u32(), mode: r.u8() };
  demand2(end.mode < 2, "tail piece mode");
  r.end();
  return { poolId, first, rows, end };
}
function concatBytes4(...parts) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}
var B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
var B64_INDEX = (() => {
  const t = new Int16Array(128).fill(-1);
  for (let i = 0; i < 64; i++) t[B64.charCodeAt(i)] = i;
  return t;
})();
function c7Base64(bytes6) {
  if (typeof bytes6.toBase64 === "function") return bytes6.toBase64();
  const parts = [];
  for (let at = 0; at < bytes6.length; at += 49152) {
    const end = Math.min(bytes6.length, at + 49152), codes = [];
    for (let i = at; i < end; i += 3) {
      const a = bytes6[i], b = i + 1 < end ? bytes6[i + 1] : 0, c = i + 2 < end ? bytes6[i + 2] : 0, n = a << 16 | b << 8 | c;
      codes.push(B64.charCodeAt(n >>> 18), B64.charCodeAt(n >>> 12 & 63), i + 1 < end ? B64.charCodeAt(n >>> 6 & 63) : 61, i + 2 < end ? B64.charCodeAt(n & 63) : 61);
    }
    parts.push(String.fromCharCode.apply(null, codes));
  }
  return parts.join("");
}
function c7FromBase64(text4) {
  if (typeof text4 !== "string" || text4.length % 4) return null;
  if (typeof Uint8Array.fromBase64 === "function") {
    try {
      return Uint8Array.fromBase64(text4);
    } catch {
      return null;
    }
  }
  const pad = text4.endsWith("==") ? 2 : text4.endsWith("=") ? 1 : 0, out = new Uint8Array(text4.length / 4 * 3 - pad);
  for (let i = 0, o = 0; i < text4.length; i += 4) {
    const last = i + 4 === text4.length, code = (k) => {
      const c2 = text4.charCodeAt(i + k);
      return c2 < 128 ? B64_INDEX[c2] : -1;
    };
    const a = code(0), b = code(1), c = last && pad === 2 ? 0 : code(2), d = last && pad ? 0 : code(3);
    if (a < 0 || b < 0 || c < 0 || d < 0) return null;
    const n = a << 18 | b << 12 | c << 6 | d;
    out[o++] = n >>> 16;
    if (o < out.length) out[o++] = n >>> 8 & 255;
    if (o < out.length) out[o++] = n & 255;
  }
  return out;
}

// src/c7-pool-indexed.js
var C7_INDEXED_LOW = 3;
var C7_INDEXED_PAGE_HEIGHT = 14;
var LOW = C7_INDEXED_LOW;
var GROUP = 1 << LOW;
var TOP = LOW + C7_INDEXED_PAGE_HEIGHT;
var PAGE_NODES = 1 << C7_INDEXED_PAGE_HEIGHT;
var MAGIC2 = [78, 73, 76, 49];
var STEP = 256;
var ZERO2 = new Uint8Array(32);
var need3 = (ok, why) => {
  if (!ok) throw Error("C7 indexed tree: " + why);
};
var compare = (a, ai, b, bi) => {
  for (let k = 0; k < 32; k++) {
    const d = a[ai + k] - b[bi + k];
    if (d) return d;
  }
  return 0;
};
var prefix = (b, a) => ((((b[a] * 256 + b[a + 1]) * 256 + b[a + 2]) * 256 + b[a + 3]) * 256 + b[a + 4]) * 256 + b[a + 5];
var le32 = (n) => {
  const b = new Uint8Array(4);
  new DataView(b.buffer).setUint32(0, n, true);
  return b;
};
var concat6 = (...parts) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
};
var TAGS = { nf: new TextEncoder().encode("NIP043/nfleaf"), cm: new TextEncoder().encode("NIP043/cmleaf") };
var asBytes = (value) => typeof value === "bigint" ? encodeField(value) : (need3(value instanceof Uint8Array && value.length === 32, "value"), value);
var c7IndexedRoom = (count) => count + (count >> 4) + 64;
var Grow = class {
  constructor(width, capacity = 64, bytes6 = null, count = 0) {
    this.width = width;
    this.bytes = bytes6 ?? new Uint8Array(width * capacity);
    this.count = count;
  }
  reserve(count) {
    if (count * this.width <= this.bytes.length) return;
    const next = new Uint8Array(Math.max(count, Math.ceil(1.25 * this.bytes.length / this.width), 64) * this.width);
    next.set(this.bytes.subarray(0, this.count * this.width));
    this.bytes = next;
  }
  at(i) {
    return this.bytes.subarray(this.width * i, this.width * i + this.width);
  }
  set(i, value) {
    need3(i <= this.count, "level slot");
    this.reserve(i + 1);
    this.bytes.set(value, this.width * i);
    if (i === this.count) this.count++;
  }
};
var IndexedBase = class {
  constructor(kind) {
    need3(kind === "nf" || kind === "cm", "kind");
    this.kind = kind;
    this.tag = TAGS[kind];
    this.empty = c7EmptyRoots();
  }
  /** Number of stored nodes of level `l` (from LOW): the ones over at least one leaf. */
  nodesAt(l) {
    return Math.ceil(this.count / 2 ** l);
  }
  leaf(i) {
    if (i >= this.count) return ZERO2;
    const next = this.nextOf(i);
    return poseidonBytes(concat6(this.tag, this.value(i), this.value(next), le32(next)));
  }
  /** The levels 0 to LOW of group `g`: its leaves, then the nodes over them. */
  group(g) {
    const rows = [[]];
    for (let i = 0; i < GROUP; i++) rows[0].push(this.leaf(g * GROUP + i));
    for (let l = 0; l < LOW; l++) {
      const below = rows[l], row = [];
      for (let k = 0; k < below.length; k += 2) row.push(poolTreeNode(below[k], below[k + 1]));
      rows.push(row);
    }
    return rows;
  }
  /** Node `k` of level `l` (LOW to 32). */
  node(l, k) {
    return k < this.nodesAt(l) ? this.stored(l, k) : this.empty[l];
  }
  get root() {
    return this.node(32, 0);
  }
  /** The siblings of leaf `i` from the leaves up, copied: later changes do not reach them. */
  path(i) {
    need3(Number.isInteger(i) && i >= 0 && i <= 4294967295, "tree slot");
    const rows = this.group(Math.floor(i / GROUP)), out = [];
    for (let l = 0; l < LOW; l++) out.push(rows[l][(i >>> l ^ 1) & GROUP / 2 ** l - 1].slice());
    for (let l = LOW; l < 32; l++) out.push(this.node(l, Math.floor(i / 2 ** l) ^ 1).slice());
    return out;
  }
  /** The nodes of level `l` + 1 over the nodes `dirty` of level `l` (sorted), hashed again; their places. */
  levelUp(l, dirty) {
    const up = [];
    for (const k of dirty) {
      const p = Math.floor(k / 2);
      if (up.at(-1) !== p) up.push(p);
    }
    for (const p of up) this.store(l + 1, p, poolTreeNode(this.node(l, 2 * p), this.node(l, 2 * p + 1)));
    return up;
  }
  /** Hashes again the groups `groups` and the nodes over them, each once. `pace(done, total)`, when given, is
   * awaited every few groups and may throw to stop: the tree is then left half changed. */
  async rehash(groups, pace) {
    let dirty = [...new Set(groups)].sort((a, b) => a - b);
    for (let i = 0; i < dirty.length; i++) {
      this.store(LOW, dirty[i], this.group(dirty[i])[LOW][0]);
      if (pace && i % STEP === STEP - 1) await pace(i + 1, dirty.length);
    }
    for (let l = LOW; l < 32; l++) {
      dirty = this.levelUp(l, dirty);
      if (pace && dirty.length >= STEP) await pace();
    }
  }
  /** The entry before `value` (32 bytes, canonical) in value order, the one after it, and the index of the new leaf. */
  link(value) {
    need3(this.count < 4294967295 && compare(value, 0, ZERO2, 0) > 0, "indexed duplicate/range");
    const index = this.before(value), nextIndex = this.nextOf(index);
    need3(nextIndex === 0 || compare(value, 0, this.value(nextIndex), 0) < 0, "indexed ordering");
    return { index, nextIndex, n: this.count };
  }
  /** Inserts one value and returns its part of the transcript: the entry before it, its path, and the path of the
   * new leaf after the entry before changed. That path does not depend on the new leaf, so it is taken after both
   * changes. */
  insert(value) {
    const v = asBytes(value), { index, nextIndex, n } = this.link(v);
    const entry = concat6(le32(index), this.value(index), this.value(nextIndex), le32(nextIndex)), beforePath = this.path(index);
    this.setNext(index, n);
    this.append(v, nextIndex);
    let dirty = [.../* @__PURE__ */ new Set([Math.floor(index / GROUP), Math.floor(n / GROUP)])].sort((a, b) => a - b);
    for (const g of dirty) this.store(LOW, g, this.group(g)[LOW][0]);
    for (let l = LOW; l < 32; l++) dirty = this.levelUp(l, dirty);
    return concat6(entry, ...beforePath, ...this.path(n));
  }
  /** Inserts values one after another, a list or 32-byte values one after another, and hashes the changed nodes
   * once, at the end. `pace` as in rehash. */
  async insertMany(values, pace) {
    const list = values instanceof Uint8Array ? (need3(values.length % 32 === 0, "values"), Array.from({ length: values.length / 32 }, (_, i) => values.subarray(32 * i, 32 * i + 32))) : values;
    const groups = [];
    for (const value of list) {
      const v = asBytes(value), { index, nextIndex, n } = this.link(v);
      this.setNext(index, n);
      this.append(v, nextIndex);
      groups.push(Math.floor(index / GROUP), Math.floor(n / GROUP));
    }
    if (groups.length) await this.rehash(groups, pace);
  }
  /** A layer over this tree, for transitions that this tree must not keep. */
  fork() {
    return new C7IndexedLayer(this);
  }
};
var C7IndexedTree = class _C7IndexedTree extends IndexedBase {
  /** The tree of value 0 alone. */
  constructor(kind) {
    super(kind);
    this.values = new Grow(32);
    this.values.set(0, ZERO2);
    this.next = new Uint32Array(64);
    this.count = 1;
    this.levels = [];
    for (let l = LOW; l <= 32; l++) this.levels[l] = new Grow(32);
    this.order = Uint32Array.of(0);
    this.recent = [];
    this.store(LOW, 0, this.group(0)[LOW][0]);
    let dirty = [0];
    for (let l = LOW; l < 32; l++) dirty = this.levelUp(l, dirty);
  }
  value(i) {
    return this.values.at(i);
  }
  nextOf(i) {
    return this.next[i];
  }
  setNext(i, j) {
    this.next[i] = j;
  }
  stored(l, k) {
    return this.levels[l].at(k);
  }
  store(l, k, bytes6) {
    this.levels[l].set(k, bytes6);
  }
  append(value, next) {
    const n = this.count;
    this.values.set(n, value);
    if (n >= this.next.length) {
      const grown = new Uint32Array(Math.ceil(1.25 * this.next.length) + 64);
      grown.set(this.next);
      this.next = grown;
    }
    this.next[n] = next;
    this.count++;
    let lo = 0, hi = this.recent.length;
    while (lo < hi) {
      const mid = lo + hi >>> 1;
      if (compare(this.values.bytes, 32 * this.recent[mid], value, 0) < 0) lo = mid + 1;
      else hi = mid;
    }
    this.recent.splice(lo, 0, n);
    if (this.recent.length > 4096) this.merge();
  }
  merge() {
    const order = new Uint32Array(this.order.length + this.recent.length), v = this.values.bytes;
    let a = 0, b = 0, o = 0;
    while (a < this.order.length || b < this.recent.length) {
      if (b >= this.recent.length || a < this.order.length && compare(v, 32 * this.order[a], v, 32 * this.recent[b]) < 0) order[o++] = this.order[a++];
      else order[o++] = this.recent[b++];
    }
    this.order = order;
    this.recent = [];
  }
  /** The index of the largest value below `value`; a value already there is refused. */
  before(value) {
    const v = this.values.bytes;
    const below = (list) => {
      let lo = 0, hi = list.length;
      while (lo < hi) {
        const mid = lo + hi >>> 1;
        if (compare(v, 32 * list[mid], value, 0) < 0) lo = mid + 1;
        else hi = mid;
      }
      need3(lo === list.length || compare(v, 32 * list[lo], value, 0) !== 0, "indexed duplicate/range");
      return lo ? list[lo - 1] : -1;
    };
    const a = below(this.order), b = below(this.recent);
    return b >= 0 && (a < 0 || compare(v, 32 * b, v, 32 * a) > 0) ? b : a;
  }
  /** The tree of `values` (32-byte canonical values, one after another) inserted one after another into the tree of
   * value 0, built at once: see fromValues. */
  static async build(kind, values, options = {}) {
    need3(values instanceof Uint8Array && values.length % 32 === 0 && values.length / 32 < 4294967295, "values");
    const count = values.length / 32 + 1, bytes6 = new Uint8Array(32 * c7IndexedRoom(count));
    bytes6.set(values, 32);
    return _C7IndexedTree.fromValues(kind, bytes6, count, options);
  }
  /** The tree whose values, in the order they were inserted, are the first `count` of `bytes`: value 0 first, then
   * the others. `bytes` is kept, not copied, and the room after the values takes later insertions. Sorting links
   * the values, and the tree is hashed level by level, about one hash per leaf and one per node. With `pages`, the
   * saved pages of that tree (see `pages`), only the levels above the pages are hashed. `pace(done, total)`, when
   * given, is awaited every few groups and may throw to stop. */
  static async fromValues(kind, bytes6, count, { pages = null, pace } = {}) {
    need3(bytes6 instanceof Uint8Array && Number.isSafeInteger(count) && count >= 1 && count < 4294967295 && bytes6.length % 32 === 0 && bytes6.length >= 32 * count && compare(bytes6, 0, ZERO2, 0) === 0, "values");
    const tree = new _C7IndexedTree(kind), room = bytes6.length / 32;
    tree.values = new Grow(32, 0, bytes6, count);
    tree.count = count;
    tree.next = new Uint32Array(Math.max(64, room));
    const keys = new Float64Array(count), order = new Uint32Array(count);
    for (let i = 0; i < count; i++) {
      keys[i] = prefix(bytes6, 32 * i);
      order[i] = i;
    }
    order.sort((x, y) => keys[x] - keys[y] || compare(bytes6, 32 * x, bytes6, 32 * y));
    need3(order[0] === 0, "indexed duplicate/range");
    for (let k = 0; k + 1 < count; k++) {
      need3(compare(bytes6, 32 * order[k], bytes6, 32 * order[k + 1]) !== 0, "indexed duplicate/range");
      tree.next[order[k]] = order[k + 1];
    }
    tree.next[order[count - 1]] = 0;
    tree.order = order;
    tree.recent = [];
    for (let l = LOW; l <= 32; l++) tree.levels[l] = new Grow(32, Math.max(1, Math.ceil(room / 2 ** l)));
    const groups = Math.ceil(count / GROUP);
    if (pages) tree.readPages(pages);
    else for (let g = 0; g < groups; g++) {
      tree.levels[LOW].set(g, tree.group(g)[LOW][0]);
      if (pace && g % STEP === STEP - 1) await pace(g + 1, groups);
    }
    for (let l = pages ? TOP : LOW, done = 0; l < 32; l++) {
      const below = tree.levels[l], above = tree.levels[l + 1], nodes = tree.nodesAt(l + 1);
      for (let k = 0; k < nodes; k++) {
        above.set(k, poolTreeNode(below.at(2 * k), 2 * k + 1 < below.count ? below.at(2 * k + 1) : tree.empty[l]));
        if (pace && ++done % (4 * STEP) === 0) await pace(groups, groups);
      }
    }
    return tree;
  }
  /** The saved pages of the levels: page `j` holds the nodes of levels LOW to TOP under node `j` of level TOP. */
  pages() {
    const out = [];
    for (let j = 0; j < this.nodesAt(TOP); j++) {
      const parts = [Uint8Array.from(MAGIC2), Uint8Array.of(this.kind === "nf" ? 0 : 1), le32(this.count), le32(j)];
      for (let l = LOW; l <= TOP; l++) {
        const width = PAGE_NODES >>> l - LOW, first = j * width, end = Math.min(first + width, this.nodesAt(l));
        parts.push(this.levels[l].bytes.subarray(32 * first, 32 * end));
      }
      out.push(concat6(...parts));
    }
    return out;
  }
  /** Takes the levels LOW to TOP from saved pages of a tree with these values. A page of another tree is refused. */
  readPages(pages) {
    need3(Array.isArray(pages) && pages.length === this.nodesAt(TOP), "indexed page count");
    pages.forEach((bytes6, j) => {
      need3(bytes6 instanceof Uint8Array && bytes6.length >= 13 && MAGIC2.every((b, i) => bytes6[i] === b), "indexed page magic");
      const view = new DataView(bytes6.buffer, bytes6.byteOffset, bytes6.length);
      need3(bytes6[4] === (this.kind === "nf" ? 0 : 1) && view.getUint32(5, true) === this.count && view.getUint32(9, true) === j, "indexed page header");
      let at = 13;
      for (let l = LOW; l <= TOP; l++) {
        const width = PAGE_NODES >>> l - LOW, first = j * width, end = Math.min(first + width, this.nodesAt(l)), level = this.levels[l];
        need3(level.count === first && at + 32 * (end - first) <= bytes6.length, "indexed page length");
        level.reserve(end);
        level.bytes.set(bytes6.subarray(at, at + 32 * (end - first)), 32 * first);
        level.count = end;
        at += 32 * (end - first);
      }
      need3(at === bytes6.length, "indexed page length");
    });
  }
};
var C7IndexedLayer = class extends IndexedBase {
  constructor(under) {
    super(under.kind);
    this.under = under;
    this.first = under.count;
    this.count = under.count;
    this.added = [];
    this.links = /* @__PURE__ */ new Map();
    this.nodes = Array.from({ length: 33 }, () => /* @__PURE__ */ new Map());
    this.sorted = [];
  }
  value(i) {
    return i < this.first ? this.under.value(i) : this.added[i - this.first].value;
  }
  nextOf(i) {
    const own2 = this.links.get(i);
    return own2 !== void 0 ? own2 : i < this.first ? this.under.nextOf(i) : this.added[i - this.first].next;
  }
  setNext(i, j) {
    this.links.set(i, j);
  }
  stored(l, k) {
    return this.nodes[l].get(k) ?? this.under.node(l, k);
  }
  store(l, k, bytes6) {
    this.nodes[l].set(k, bytes6);
  }
  append(value, next) {
    const n = this.count;
    this.added.push({ value: value.slice(), next });
    this.count++;
    let lo = 0, hi = this.sorted.length;
    while (lo < hi) {
      const mid = lo + hi >>> 1;
      if (compare(this.value(this.sorted[mid]), 0, value, 0) < 0) lo = mid + 1;
      else hi = mid;
    }
    this.sorted.splice(lo, 0, n);
  }
  before(value) {
    const deep = this.under.before(value);
    let lo = 0, hi = this.sorted.length;
    while (lo < hi) {
      const mid = lo + hi >>> 1;
      if (compare(this.value(this.sorted[mid]), 0, value, 0) < 0) lo = mid + 1;
      else hi = mid;
    }
    need3(lo === this.sorted.length || compare(this.value(this.sorted[lo]), 0, value, 0) !== 0, "indexed duplicate/range");
    const own2 = lo ? this.sorted[lo - 1] : -1;
    return own2 >= 0 && compare(this.value(own2), 0, this.value(deep), 0) > 0 ? own2 : deep;
  }
};

// src/c7-pool-state.js
var need4 = (ok, why) => {
  if (!ok) throw Error("C7 pool state: " + why);
};
var ZERO3 = new Uint8Array(32);
var C7_SETTLED_CONFIRMATIONS = 10;
var C7_LEVELS_EVERY = 1024;
var PARTS_KEPT = 64;
var le322 = (n) => Uint8Array.of(n & 255, n >>> 8 & 255, n >>> 16 & 255, n >>> 24);
function c7OpeningCounts(opening) {
  const b = typeof opening === "string" ? Uint8Array.from(opening.match(/../g) ?? [], (v2) => parseInt(v2, 16)) : opening;
  need4(b instanceof Uint8Array && b.length === C7_OPENING_BYTES, "opening");
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  return {
    notes: v.getUint32(96, true),
    nfs: v.getUint32(100, true),
    seen: v.getUint32(104, true),
    mode: b[108],
    history: v.getUint32(141, true),
    notesRoot: b.slice(0, 32),
    nfsRoot: b.slice(32, 64),
    seenRoot: b.slice(64, 96),
    historyRoot: b.slice(109, 141)
  };
}
var C7MemoryStore = class {
  #entries = /* @__PURE__ */ new Map();
  async read(key) {
    return this.#entries.get(key) ?? null;
  }
  async compareAndSwap(key, expected, replacement) {
    if ((this.#entries.get(key) ?? null) !== expected) return false;
    this.#entries.set(key, replacement);
    return true;
  }
  async remove(key) {
    this.#entries.delete(key);
  }
  keys() {
    return [...this.#entries.keys()];
  }
};
var prefix2 = (b, a) => ((((b[a] * 256 + b[a + 1]) * 256 + b[a + 2]) * 256 + b[a + 3]) * 256 + b[a + 4]) * 256 + b[a + 5];
function c7Compare(a, ai, b, bi) {
  for (let k = 0; k < 32; k++) {
    const d = a[ai + k] - b[bi + k];
    if (d) return d;
  }
  return 0;
}
function c7SortedOrder(values) {
  const n = values.length / 32, keys = new Float64Array(n), order = new Uint32Array(n);
  for (let i = 0; i < n; i++) {
    keys[i] = prefix2(values, 32 * i);
    order[i] = i;
  }
  order.sort((x, y) => keys[x] - keys[y] || c7Compare(values, 32 * x, values, 32 * y));
  return order;
}
function c7LowerBound(values, order, value) {
  let lo = 0, hi = order.length;
  while (lo < hi) {
    const mid = lo + hi >>> 1;
    if (c7Compare(values, 32 * order[mid], value, 0) < 0) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}
var C7StatePart = class {
  constructor(bytes6) {
    const p = decodeC7StatePart(bytes6);
    this.index = p.index;
    this.opening = p.opening;
    this.previous = p.previous;
    this.poolId = p.poolId;
    this.columns = p.columns;
    this.size = bytes6.length;
    this.nfOrder = null;
    this.cmOrder = null;
  }
  get nfSorted() {
    return this.nfOrder ??= c7SortedOrder(this.columns.nfs);
  }
  get cmSorted() {
    return this.cmOrder ??= c7SortedOrder(this.columns.cms);
  }
};
var C7PoolState = class {
  constructor() {
    this.memoryStore = new C7MemoryStore();
    this.levelsEvery = C7_LEVELS_EVERY;
    this.clear();
  }
  /** Forgets everything: the next scan reads the pool again, from the store or from the node. */
  clear() {
    this.binding = null;
    this.store = null;
    this.size = null;
    this.chunkCount = 0;
    this.chunks = [];
    this.indexName = null;
    this.capsName = null;
    this.parts = /* @__PURE__ */ new Map();
    this.sealedCounts = { notes: 0, nfs: 1, seen: 1, history: 0, mode: 0 };
    this.sealedFrontiers = { notes: { count: 0, ommers: [] }, history: { count: 0, ommers: [] } };
    this.sealedPoint = null;
    this.pieces = [];
    this.tailRows = [];
    this.fresh = [];
    this.notes = new C7AppendTree();
    this.history = new C7AppendTree();
    this.nfs = 1;
    this.seen = 1;
    this.mode = 0;
    this.point = null;
    this.pointBlock = null;
    this.bound = null;
    this.publications = [];
    this.sealAt = null;
    this.capsCounts = null;
    this.cipher = null;
    this.world = null;
    this.levels = [];
    this.levelsPending = false;
    this.dropped = [];
    this.settled = 0;
    this.fetchState = null;
  }
  /** Ties this object to one account and pool. Another one clears it. */
  attach(binding, store) {
    if (this.binding !== binding) {
      this.clear();
      this.binding = binding;
    }
    this.store = store;
  }
  get tailCount() {
    return this.pieces.reduce((n, p) => n + p.count, 0) + this.fresh.length;
  }
  get sealedSequence() {
    return this.chunkCount * (this.size ?? 0);
  }
  get sequence() {
    return this.sealedSequence + this.tailCount;
  }
  /** Counts as in an opening, at the end of the tail. */
  get counts() {
    return { notes: this.notes.count, nfs: this.nfs, seen: this.seen, mode: this.mode, history: this.history.count };
  }
  get tail() {
    need4(this.tailRows, "tail not read");
    return this.tailRows.length ? this.fresh.length ? [...this.tailRows, ...this.fresh] : this.tailRows : this.fresh;
  }
  /* --- Pages read when needed. --- */
  async loadIndex() {
    if (this.chunks) return this.chunks;
    need4(this.indexName, "chunk index");
    const bytes6 = await this.store.readPage(this.indexName);
    if (!bytes6) throw Object.assign(Error("C7 pool state: the chunk index is missing or damaged"), { code: "C7_PAGE_MISSING" });
    const index = decodeC7ChunkIndex(bytes6);
    need4(index.size === this.size && index.chunks.length === this.chunkCount, "chunk index shape");
    this.chunks = index.chunks;
    return this.chunks;
  }
  async loadCaps() {
    if (this.notes.capsLoaded && this.history.capsLoaded) return;
    let caps = { notes: new C7Values(), history: new C7Values() };
    if (this.capsName) {
      const bytes6 = await this.store.readPage(this.capsName);
      if (!bytes6) throw Object.assign(Error("C7 pool state: the subtree roots are missing or damaged"), { code: "C7_PAGE_MISSING" });
      const c = decodeC7Caps(bytes6);
      caps = { notes: new C7Values(c.notes), history: new C7Values(c.history) };
    }
    this.notes.loadCaps(caps.notes);
    this.history.loadCaps(caps.history);
  }
  async loadTail() {
    if (this.tailRows) return this.tail;
    const rows = [];
    for (const piece of this.pieces) {
      const bytes6 = await this.store.readPage(piece.name);
      if (!bytes6) throw Object.assign(Error("C7 pool state: a tail piece is missing or damaged"), { code: "C7_PAGE_MISSING" });
      const p = decodeC7TailPiece(bytes6);
      need4(p.first === this.sealedSequence + rows.length && p.rows.length === piece.count, "tail piece place");
      p.rows.forEach((row, i) => rows.push({ ...row, sequence: p.first + i + 1 }));
      piece.end = p.end;
    }
    this.tailRows = rows;
    return this.tail;
  }
  /* --- Parts. --- */
  async readPart(name) {
    return this.store.readState(name);
  }
  async keepPart(name, bytes6) {
    await this.store.writeState(name, bytes6);
  }
  /** The state part of chunk `k`, from memory or from the store. Kept in memory among the ones used last, unless
   * `keep` is false. */
  async part(k, { keep = true } = {}) {
    let part = this.parts.get(k);
    if (part) {
      this.parts.delete(k);
      this.parts.set(k, part);
      return part;
    }
    const chunk = (await this.loadIndex())[k];
    need4(chunk, "chunk " + k);
    let bytes6 = await this.readPart(chunk.state);
    if (!bytes6 && this.fetchState) {
      bytes6 = await this.fetchState(k, chunk.state);
      if (bytes6) await this.keepPart(chunk.state, bytes6);
    }
    if (!bytes6) throw Object.assign(Error("C7 pool state: the state part of chunk " + k + " is missing or damaged; scan again"), { code: "C7_PART_MISSING", chunk: k });
    part = new C7StatePart(bytes6);
    need4(part.columns.count === this.size && part.index === k, "stored state part");
    if (keep) {
      this.parts.set(k, part);
      if (this.parts.size > PARTS_KEPT) this.parts.delete(this.parts.keys().next().value);
    }
    return part;
  }
  /** The chunk that holds the value of ordinal `i` of a kind ('notes', 'nfs', 'history'), or -1 when the tail does. */
  async chunkOf(kind, i) {
    const chunks = await this.loadIndex();
    const first = (c) => kind === "nfs" ? c.start.nfs - 1 : c.start[kind];
    const end = kind === "nfs" ? this.sealedCounts.nfs - 1 : this.sealedCounts[kind];
    if (!chunks.length || i >= end) return -1;
    let lo = 0, hi = chunks.length - 1;
    while (lo < hi) {
      const mid = lo + hi + 1 >>> 1;
      if (first(chunks[mid]) <= i) lo = mid;
      else hi = mid - 1;
    }
    return lo;
  }
  /** The values of ordinals [from, to) of one kind, 'notes' (commitments) or 'history' (note roots), one after
   * another, from the parts and the tail. */
  async leaves(kind, from, to) {
    need4(kind === "notes" || kind === "history", "leaf kind");
    const out = new Uint8Array(32 * (to - from));
    let i = from;
    while (i < to) {
      const k = await this.chunkOf(kind, i);
      if (k < 0) break;
      const part = await this.part(k), first = this.chunks[k].start[kind], values = kind === "notes" ? part.columns.cms : part.columns.roots;
      const n = Math.min(to - i, first + values.length / 32 - i);
      out.set(values.subarray(32 * (i - first), 32 * (i - first + n)), 32 * (i - from));
      i += n;
    }
    if (i < to) {
      let ordinal = this.sealedCounts[kind];
      for (const row of await this.loadTail()) {
        const list = kind === "notes" ? row.cms : row.noteRoot ? [row.noteRoot] : [];
        for (const v of list) {
          if (ordinal >= i && ordinal < to) out.set(v, 32 * (ordinal - from));
          ordinal++;
        }
        if (ordinal >= to) break;
      }
      need4(ordinal >= to, "leaves past the end");
    }
    return out;
  }
  /** Transition `sequence` (1 for the first) as {sequence, form, rootIndex, nfs, cms, noteRoot}, with its height,
   * block and txid when the tail holds it. */
  async transition(sequence) {
    need4(Number.isSafeInteger(sequence) && sequence >= 1 && sequence <= this.sequence, "transition");
    if (sequence > this.sealedSequence) return (await this.loadTail())[sequence - this.sealedSequence - 1];
    const k = Math.floor((sequence - 1) / this.size), part = await this.part(k);
    return { sequence, ...part.columns.row(sequence - 1 - k * this.size) };
  }
  /** The transition that inserted `value` (32 bytes) of a kind, 'nfs' or 'notes': {sequence}, or null. Searches the
   * tail and then the parts, newest first, down to the transition after `from`. */
  async find(kind, value, { from = 0 } = {}) {
    need4(kind === "nfs" || kind === "notes", "value kind");
    const tail = await this.loadTail();
    for (let t = tail.length - 1; t >= 0 && tail[t].sequence > from; t--)
      for (const v of kind === "nfs" ? tail[t].nfs : tail[t].cms) if (c7Compare(v, 0, value, 0) === 0) return { sequence: tail[t].sequence };
    for (let k = this.chunkCount - 1; k >= 0 && (k + 1) * this.size > from; k--) {
      const part = await this.part(k), columns = part.columns, values = kind === "nfs" ? columns.nfs : columns.cms;
      const order = kind === "nfs" ? part.nfSorted : part.cmSorted, at = c7LowerBound(values, order, value);
      if (at < order.length && c7Compare(values, 32 * order[at], value, 0) === 0) {
        const local = order[at], ends = kind === "nfs" ? columns.nfEnd : columns.cmEnd;
        let lo = 0, hi = columns.count - 1;
        while (lo < hi) {
          const mid = lo + hi >>> 1;
          if (ends[mid] > local) hi = mid;
          else lo = mid + 1;
        }
        const sequence = k * this.size + lo + 1;
        return sequence > from ? { sequence } : null;
      }
    }
    return null;
  }
  /** The place of a root among the historical ones, the newest looked at first, or -1. */
  async historyIndexOf(root) {
    let ordinal = this.history.count;
    const tail = await this.loadTail();
    for (let t = tail.length - 1; t >= 0; t--) {
      const r = tail[t].noteRoot;
      if (!r) continue;
      ordinal--;
      if (c7Compare(r, 0, root, 0) === 0) return ordinal;
    }
    for (let k = this.chunkCount - 1; k >= 0; k--) {
      const part = await this.part(k), roots = part.columns.roots;
      for (let i = roots.length / 32 - 1; i >= 0; i--) if (c7Compare(roots, 32 * i, root, 0) === 0) return this.chunks[k].start.history + i;
    }
    return -1;
  }
  /** The path of note `position` in the note tree as it was with `count` notes, and its root then. */
  async notePath(position, count) {
    await this.loadCaps();
    return this.notes.pathAt(position, count, (a, b) => this.leaves("notes", a, b));
  }
  /** How many nullifiers and commitments transitions 1 to `s` inserted. */
  async #countsAt(s) {
    if (s >= this.sealedSequence) {
      let nfs = this.sealedCounts.nfs - 1, cms = this.sealedCounts.seen - 1;
      if (s > this.sealedSequence) for (const row of (await this.loadTail()).slice(0, s - this.sealedSequence)) {
        nfs += row.nfs.length;
        cms += row.cms.length;
      }
      return { nfs, cms };
    }
    const chunks = await this.loadIndex(), k = Math.floor(s / this.size), i = s - k * this.size, start = chunks[k].start;
    if (!i) return { nfs: start.nfs - 1, cms: start.seen - 1 };
    const c = (await this.part(k)).columns;
    return { nfs: start.nfs - 1 + c.nfEnd[i - 1], cms: start.seen - 1 + c.cmEnd[i - 1] };
  }
  /** The nullifiers and the commitments that transitions `from` + 1 to `to` inserted, one after another, with their
   * counts. With `tree`, each list starts with value 0 and has room after it, as C7IndexedTree.fromValues takes it. */
  async indexedValues(from, to, { tree = false, onProgress } = {}) {
    need4(Number.isSafeInteger(from) && from >= 0 && from <= to && to <= this.sequence, "transitions");
    const a = await this.#countsAt(from), b = await this.#countsAt(to), lead = tree ? 1 : 0;
    const count = { nfs: lead + b.nfs - a.nfs, cms: lead + b.cms - a.cms };
    const out = { count, nfs: new Uint8Array(32 * (tree ? c7IndexedRoom(count.nfs) : count.nfs)), cms: new Uint8Array(32 * (tree ? c7IndexedRoom(count.cms) : count.cms)) };
    const at = { nfs: 32 * lead, cms: 32 * lead };
    let s = from;
    while (s < to && s < this.sealedSequence) {
      const k = Math.floor(s / this.size), first = k * this.size, c = (await this.part(k, { keep: false })).columns;
      const i0 = s - first, i1 = Math.min(to, first + this.size) - first;
      for (const [key, values, [v0], [, v1]] of [["nfs", c.nfs, c.nfsOf(i0), c.nfsOf(i1 - 1)], ["cms", c.cms, c.cmsOf(i0), c.cmsOf(i1 - 1)]]) {
        out[key].set(values.subarray(32 * v0, 32 * v1), at[key]);
        at[key] += 32 * (v1 - v0);
      }
      s = first + i1;
      onProgress?.({ phase: "values", chunk: k + 1, chunks: this.chunkCount });
    }
    if (s < to) for (const row of (await this.loadTail()).slice(s - this.sealedSequence, to - this.sealedSequence)) {
      for (const v of row.nfs) {
        out.nfs.set(v, at.nfs);
        at.nfs += 32;
      }
      for (const v of row.cms) {
        out.cms.set(v, at.cms);
        at.cms += 32;
      }
    }
    need4(at.nfs === 32 * count.nfs && at.cms === 32 * count.cms, "indexed values");
    return out;
  }
  /** The public world at the end of the tail, which must have the opening `opening`, for the transactions built on
   * it. Its indexed trees are a base at a settled transition and a layer over it to the end of the tail. The base
   * comes from memory, from a saved level set (the newest first) or from the values of the pool, in that order: a
   * source whose trees do not give the opening is dropped and the next one is tried. The base moves to the last
   * settled transition when it is levelsEvery transitions behind it; the scanner then keeps its levels (levelPages).
   * `onProgress(p)` is told how far it went; `pace()`, awaited between steps of hashing, may throw to stop. */
  async publicWorld(opening, { onProgress, pace } = {}) {
    const expected = typeof opening === "string" ? opening : c7HexOf(opening);
    await this.loadCaps();
    const target = this.sequence, settled = Math.min(target, Math.max(this.settled, this.sealedSequence));
    for (const source of ["memory", ...this.levels.filter((set) => set.sequence <= target), "values"]) {
      if (source === "memory" && !(this.world && this.world.base.sequence <= target)) continue;
      const trees = await this.#indexed(source, target, settled, { onProgress, pace });
      if (!trees) continue;
      const world = new C7PoolWorld(this, { notes: this.notes, history: this.history, nfs: trees.nfs, seen: trees.seen, mode: this.mode });
      if (c7HexOf(world.opening()) === expected) return world;
      this.world = null;
      this.levelsPending = false;
      if (typeof source === "object") this.#dropLevels(source);
    }
    need4(false, "state opening");
  }
  /** The layer of the indexed trees at transition `target`, from `source`: 'memory', a level set or 'values'. Null
   * when a level set cannot be read: it is dropped. */
  async #indexed(source, target, settled, { onProgress, pace }) {
    let w = source === "memory" ? this.world : null;
    const step = (phase) => async (done, total) => {
      onProgress?.({ phase, done, total });
      await pace?.();
    };
    if (!w) {
      const set = typeof source === "object" ? source : null;
      let pages = null;
      if (set) {
        onProgress?.({ phase: "levels" });
        pages = await this.#readLevels(set);
        if (!pages) {
          this.#dropLevels(set);
          return null;
        }
      }
      const at = set ? set.sequence : settled, values = await this.indexedValues(0, at, { tree: true, onProgress });
      const build = (kind, key) => C7IndexedTree.fromValues(kind, values[key], values.count[key], { pages: pages?.[key] ?? null, pace: step("indexed-trees") });
      let base;
      try {
        base = { nfs: await build("nf", "nfs"), seen: await build("cm", "cms"), sequence: at };
      } catch (e) {
        if (set && /indexed page/.test(e?.message)) {
          this.#dropLevels(set);
          return null;
        }
        throw e;
      }
      w = this.world = { base, layer: null };
      this.levelsPending = !set;
    }
    let moving = true;
    try {
      if (settled - w.base.sequence >= this.levelsEvery) {
        const v = await this.indexedValues(w.base.sequence, settled, { onProgress });
        w.layer = null;
        await w.base.nfs.insertMany(v.nfs, step("settling"));
        await w.base.seen.insertMany(v.cms, step("settling"));
        w.base.sequence = settled;
        this.levelsPending = true;
      }
      moving = false;
      if (w.layer && w.layer.sequence > target) w.layer = null;
      w.layer ??= { nfs: w.base.nfs.fork(), seen: w.base.seen.fork(), sequence: w.base.sequence };
      if (w.layer.sequence < target) {
        const v = await this.indexedValues(w.layer.sequence, target, { onProgress });
        await w.layer.nfs.insertMany(v.nfs, step("applying"));
        await w.layer.seen.insertMany(v.cms, step("applying"));
        w.layer.sequence = target;
      }
    } catch (e) {
      if (moving) {
        this.world = null;
        this.levelsPending = false;
      } else w.layer = null;
      throw e;
    }
    return w.layer;
  }
  /** The pages of a level set, or null when one is missing or damaged. */
  async #readLevels(set) {
    const read = async (names) => {
      const out = [];
      for (const name of names) {
        const bytes6 = await this.store.readPage(name);
        if (!bytes6) return null;
        out.push(bytes6);
      }
      return out;
    };
    const nfs = await read(set.nfs), cms = nfs && await read(set.seen);
    if (nfs && cms) return { nfs, cms };
    if (await this.store.headChanged()) throw Object.assign(Error("C7 pool state: the pool state changed in another tab; retry"), { code: "C7_HEAD_RACE" });
    return null;
  }
  #dropLevels(set) {
    if (!this.levels.includes(set)) return;
    this.levels = this.levels.filter((s) => s !== set);
    this.dropped.push(...set.nfs, ...set.seen);
  }
  /** When the base has levels that no saved set holds: their pages, as [name, bytes], and the names of the pages let
   * go. The saved sets become the new one and, of the ones before it, the newest at or below the sealed point, or
   * else the newest. Null when there is nothing to save. */
  levelPages() {
    const base = this.world?.base;
    if (!this.levelsPending || !base) return null;
    const pages = [], names = (tree) => tree.pages().map((bytes6) => {
      const name = c7Sha256Hex(bytes6);
      pages.push([name, bytes6]);
      return name;
    });
    const set = { sequence: base.sequence, nfs: names(base.nfs), seen: names(base.seen) };
    const older = this.levels.filter((s) => s.sequence < set.sequence), keep = older.find((s) => s.sequence <= this.sealedSequence) ?? older[0];
    const dropped = this.levels.filter((s) => s !== keep).flatMap((s) => [...s.nfs, ...s.seen]);
    this.levels = keep ? [set, keep] : [set];
    return { pages, dropped };
  }
  /** A reorganization took back the transitions after `sequence`: the layer of the indexed trees goes. The base in
   * memory and the saved level sets stay even when they are later. They hold only the values of the transitions, and
   * the scanner cuts where it last knew a block, often well before the blocks that changed; a reorganization that
   * did not change those values leaves them right. The opening of the state decides (publicWorld): a base that does
   * not give it is dropped there, and the next source is tried. */
  cutIndexed(sequence) {
    const w = this.world;
    if (w?.layer && w.layer.sequence > sequence) w.layer = null;
  }
  /** Forgets the indexed trees and their saved levels: another pool history. Returns the names of the pages let go. */
  dropIndexed() {
    const names = this.levels.flatMap((s) => [...s.nfs, ...s.seen]);
    this.world = null;
    this.levelsPending = false;
    this.levels = [];
    return names;
  }
};
var C7PoolWorld = class _C7PoolWorld {
  constructor(pool, { notes, history, nfs, seen, mode }) {
    Object.assign(this, { pool, notes, history, nfs, seen, mode });
    this.added = [];
  }
  get noteCount() {
    return this.notes.count;
  }
  opening() {
    return concatBytes4(
      this.notes.root,
      this.nfs.root,
      this.seen.root,
      le322(this.notes.count),
      le322(this.nfs.count),
      le322(this.seen.count),
      Uint8Array.of(this.mode),
      this.history.root,
      le322(this.history.count)
    );
  }
  /** A world on top of this one: this one is read and stays as it is. */
  fork() {
    return new _C7PoolWorld(this.pool, { notes: this.notes.copy(), history: this.history.copy(), nfs: this.nfs.fork(), seen: this.seen.fork(), mode: this.mode });
  }
  historyIndexOf(root) {
    return this.pool.historyIndexOf(root);
  }
  async #historyPath(index) {
    const known = this.pool.history.count;
    return (await this.history.pathAt(index, this.history.count, async (a, b) => {
      const out = new Uint8Array(32 * (b - a)), inPool = Math.min(b, known);
      if (inPool > a) out.set(await this.pool.leaves("history", a, inPool), 0);
      for (let i = Math.max(a, known); i < b; i++) out.set(this.added[i - known], 32 * (i - a));
      return out;
    })).path;
  }
  /** The transcript of a transition, as C7PublicWorld.transition gives it, applied to this world. */
  async transition({ form, cms, nfs, rootIndex }) {
    need4(C7_FORMS.includes(form), "form");
    const f = C7_FORMS.indexOf(form), dep = f < 2, join3 = form === "J2", old = this.opening(), parts = [];
    need4(cms.length === C7_FORM_CREATED[f] && nfs.length === C7_FORM_SPENT[f], "transition shape");
    need4(this.mode === Number(form !== "D0"), "mode");
    if (!dep) {
      need4(Number.isInteger(rootIndex) && rootIndex >= 0 && rootIndex < this.history.count, "historical root");
      parts.push(le322(rootIndex), ...await this.#historyPath(rootIndex));
    }
    need4(new Set(nfs.map(c7HexOf)).size === nfs.length, "duplicate nullifiers");
    for (const nf of nfs) parts.push(this.nfs.insert(decodeField(nf)));
    for (const cm of cms) {
      need4(this.notes.count <= 4294967293 && decodeField(cm) > 0n, "note capacity/value");
      parts.push(...this.notes.nextPath());
      this.notes.append(cm);
      parts.push(this.seen.insert(decodeField(cm)));
    }
    if (cms.length) {
      need4(this.history.count < 4294967295, "historical capacity");
      const root = this.notes.root;
      parts.push(...this.history.nextPath());
      this.history.append(root);
      this.added.push(root);
    }
    this.mode = Number(form !== "W_full_no_change");
    const raw = concatBytes4(Uint8Array.of(join3 ? 3 : 2, f), old, this.opening(), ...dep ? [ZERO3] : nfs, ...cms, ...parts);
    need4(raw.length <= 15360, "transcript capacity");
    return raw;
  }
};

// src/c7-operations.js
var OPS = ["D", "T1", "T2", "T3", "W"];
var MAX_MONEY = 2100000000000000000n;
var QUANTUM2 = 10000000000n;
var EMPTY_W_DATA = "04bf938a28af8bc7ab2810e0adf3cbbb55aa4feb79827feed2722c5123baac15";
var utf86 = (s) => new TextEncoder().encode(s);
var hex6 = (b) => Array.from(b, (v) => v.toString(16).padStart(2, "0")).join("");
var same2 = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
function require2(ok, reason) {
  if (!ok) throw new Error("C7: " + reason);
}
function bytes4(value, length, label2) {
  require2(value instanceof Uint8Array && value.length === length, label2 + " length");
  return value;
}
function unhex4(value, length) {
  require2(typeof value === "string" && /^[0-9a-f]*$/.test(value) && value.length === length * 2, "canonical hex");
  return Uint8Array.from(value.match(/../g) ?? [], (v) => parseInt(v, 16));
}
function concat7(...parts) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let offset = 0;
  for (const p of parts) {
    out.set(p, offset);
    offset += p.length;
  }
  return out;
}
function le(value, length) {
  let n = BigInt(value);
  require2(n >= 0n, "unsigned integer");
  const out = new Uint8Array(length);
  for (let i = 0; i < length; i++, n >>= 8n) out[i] = Number(n & 255n);
  require2(n === 0n, "integer overflow");
  return out;
}
function money(value, zero = false) {
  require2(typeof value === "bigint" || typeof value === "string" && /^(0|[1-9][0-9]*)$/.test(value), "exact atomic amount required");
  const n = BigInt(value);
  require2(n >= (zero ? 0n : 1n) && n <= MAX_MONEY, "money range");
  return n;
}
function decimal(value) {
  if (typeof value === "bigint") return String(value);
  if (Array.isArray(value)) return value.map(decimal);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, decimal(v)]));
  return value;
}
function destination(script) {
  require2(script instanceof Uint8Array && (script.length === 25 && hex6(script.slice(0, 3)) === "76a914" && hex6(script.slice(-2)) === "88ac" || script.length === 34 && [82, 83].includes(script[0]) && script[1] === 32), "payout must be Legacy or strict PQ/ECDSA");
  return script;
}
function member(cm, index, path) {
  require2(Number.isInteger(index) && index >= 0 && index <= 4294967295 && Array.isArray(path) && path.length === 32, "Merkle shape");
  let value = decodeField(cm), at = BigInt(index);
  for (const sibling of path) {
    const other = decodeField(bytes4(sibling, 32, "sibling"));
    value = poseidonPermutation(at & 1n ? [0n, other, value] : [0n, value, other])[0];
    at >>= 1n;
  }
  return encodeField(value);
}
function descriptor(note) {
  return { domain: hex6(note.domain), asset_id: hex6(note.assetId), owner: hex6(note.owner), view_pub: hex6(note.viewPub) };
}
function seal(recipient, amount, domain, assetId) {
  require2(recipient && recipient.domain === hex6(domain) && recipient.asset_id === hex6(assetId), "recipient instance");
  require2(isC7Descriptor(recipient), "a C7 pool needs a version 3 private address");
  return sealC7Note({ descriptor: recipient, amountAtomic: amount });
}
function changeOf(request, note) {
  const own2 = descriptor(note);
  const change = request.change;
  require2(isC7Descriptor(change) && change.owner === own2.owner && change.view_pub === own2.view_pub && change.domain === own2.domain && change.asset_id === own2.asset_id, "C7 change address must hold the spent note");
  return change;
}
function c7ProofBytes(proof) {
  const fp = 21888242871839275222246405745257275088696311157297823662689037894645226208583n;
  const g1 = (p) => {
    const x = BigInt(p[0]), y = BigInt(p[1]);
    require2(x >= 0n && x < fp && y > 0n && y < fp && (y * y - x * x * x - 3n) % fp === 0n, "G1 encoding");
    return le(x | (y > fp - y ? 1n : 0n) << 255n, 32);
  };
  const g2 = (p) => {
    const x = p[0].map(BigInt), y = p[1].map(BigInt), neg = y.map((v) => (fp - v) % fp);
    require2(x.length === 2 && y.length === 2 && [...x, ...y].every((v) => v >= 0n && v < fp), "G2 encoding");
    const sign = y[1] > neg[1] || y[1] === neg[1] && y[0] > neg[0];
    return concat7(le(x[0], 32), le(x[1] | (sign ? 1n : 0n) << 255n, 32));
  };
  return concat7(g1(proof.pi_a), g2(proof.pi_b), g1(proof.pi_c));
}
function createC7OperationWallet({ expectedGenesis, expectedCommitment, kind = "xna" } = {}) {
  if (kind !== "xna") throw Error("C7 pools hold XNA");
  const network = unhex4(expectedGenesis, 32), pool = unhex4(expectedCommitment, 32);
  const intents = /* @__PURE__ */ new WeakMap();
  const fingerprint = (p) => hex6(sha2562(utf86(JSON.stringify(p))));
  function context(request, op) {
    const { manifest } = request;
    require2(manifest?.profile === C7_PROFILE, "unsupported manifest profile");
    require2(manifest.network === expectedGenesis && manifest.commitment === expectedCommitment, "manifest differs from pinned instance");
    const D = bytes4(request.domain, 32, "domain"), AID = bytes4(request.assetId, 32, "asset");
    const unit = 1n;
    const ctx = c7PublicationContext({ domain: D, assetId: AID, unit });
    require2(hex6(ctx) === manifest.context && decodeField(ctx) !== 0n, "domain/asset context mismatch");
    const fee = money(request.fee, true), levels = manifest.fees?.[op];
    require2(Array.isArray(levels) && levels.length > 0, "missing operation fee levels");
    const approved = levels.map((v) => {
      if (typeof v === "number") require2(Number.isSafeInteger(v) && v >= 0, "unsafe manifest fee");
      return money(typeof v === "number" ? String(v) : v, true);
    });
    require2(approved.includes(fee), "unapproved fee");
    return { D, AID, ctx, fee, unit, quantum: QUANTUM2, input: { ctx: decodeField(ctx), D: Array.from(D), AID: Array.from(AID), unit, registryRoot: Array(32).fill(0), fee } };
  }
  function spent(request, state) {
    const row = request.spent;
    require2(row && row.note instanceof Uint8Array, "spent note required");
    const note = bytes4(row.note, 169, "spent note"), sk = bytes4(row.spendSecret, 32, "spend secret");
    const decoded = decodeNote(note), cm = noteCommitment(note), nf = noteNullifier(note, sk);
    const root = bytes4(request.root, 32, "historical root");
    require2(decodeField(root) !== 0n && same2(decoded.domain, state.D) && same2(decoded.assetId, state.AID), "spent note instance/root");
    require2(same2(member(cm, row.index, row.path), root), "spent note membership");
    money(decoded.amountAtomic);
    Object.assign(state.input, {
      R: decodeField(root),
      nf: decodeField(nf),
      sk: Array.from(sk),
      spentNote: Array.from(note),
      spentCm: decodeField(cm),
      spentAmount: decoded.amountAtomic,
      spentIndex: row.index,
      spentPath: row.path.map(decodeField)
    });
    return { decoded, cm, nf, root, resource: { cm: hex6(cm), nf: hex6(nf) } };
  }
  function finish(op, state, created, blob, publics, resources, payout = new Uint8Array(), funding = new Uint8Array()) {
    const prepared = {
      operation: op,
      input: decimal(state.input),
      publics: publics.map(String),
      created,
      blob,
      resources,
      payout: payout.slice(),
      funding: funding.slice(),
      network: network.slice(),
      pool: pool.slice()
    };
    intents.set(prepared, fingerprint(prepared));
    return prepared;
  }
  function prepareDeposit(request) {
    const state = context(request, "D"), amount = money(request.amountAtomic);
    require2(amount % state.quantum === 0n, "deposit must be a multiple of 100 XNA");
    const funding = bytes4(request.funding, 36, "funding outpoint");
    require2(money(request.fundingValue) === money(amount + state.fee), "funding must equal amount plus fee");
    const created = seal(request.recipient, amount, state.D, state.AID);
    const blob = encodeC7Publication("D0", { cms: [created.cm], records: [created.record] });
    const data = c7PublicationHash("D0", blob), dep = poseidonBytes(concat7(utf86("NIP045/dep"), le(amount, 8), created.cm));
    Object.assign(state.input, { note: Array.from(created.note), cm: decodeField(created.cm), amount, dep: decodeField(dep), data_hash: decodeField(data) });
    return finish("D", state, [created], blob, [decodeField(state.ctx), decodeField(dep), decodeField(data), amount, state.fee], [], void 0, funding);
  }
  function prepareTransfer(request) {
    require2(["T1", "T2", "T3"].includes(request.operation), "transfer operation");
    const state = context(request, request.operation), input = spent(request, state);
    require2(Array.isArray(request.outputs) && request.outputs.length === Number(request.operation[1]), "transfer output count");
    let total = state.fee, changes = 0;
    const flags = [], created = request.outputs.map((output) => {
      require2(output && (output.isChange === void 0 || typeof output.isChange === "boolean"), "change flag must be Boolean");
      const amount = money(output.amountAtomic), change = output.isChange === true;
      if (change) changes++;
      else require2(amount % state.quantum === 0n, "recipient amount must be a multiple of 100 XNA");
      const own2 = changeOf(request, input.decoded);
      if (change && output.recipient) require2(Object.keys(own2).every((k) => output.recipient[k] === own2[k]), "change must preserve owner and viewing key");
      total = money(total + amount);
      flags.push(change ? 1 : 0);
      return seal(change ? own2 : output.recipient, amount, state.D, state.AID);
    });
    require2(changes <= 1 && total === input.decoded.amountAtomic, "transfer conservation or duplicate change");
    require2(created.every((row) => !same2(row.cm, input.cm)) && new Set(created.map((row) => hex6(row.cm))).size === created.length, "fresh distinct outputs");
    const blob = encodeC7Publication(request.operation, { cms: created.map((row) => row.cm), records: created.map((row) => row.record), nf: input.nf });
    const data = c7PublicationHash(request.operation, blob);
    Object.assign(state.input, {
      data_hash: decodeField(data),
      notes: created.map((row) => Array.from(row.note)),
      amounts: created.map((row) => decodeNote(row.note).amountAtomic),
      cms: created.map((row) => decodeField(row.cm)),
      changeFlags: flags
    });
    return finish(request.operation, state, created, blob, [decodeField(state.ctx), decodeField(input.root), decodeField(input.nf), decodeField(data), state.fee, ...state.input.cms], [input.resource]);
  }
  function prepareWithdrawal(request) {
    const state = context(request, "W"), input = spent(request, state), amount = money(request.amountAtomic);
    const payout = destination(request.payoutScript);
    const left = input.decoded.amountAtomic - amount - state.fee;
    require2(left >= 0n, "withdrawal conservation");
    if (amount >= QUANTUM2) require2(amount % state.quantum === 0n, "withdrawal must be a multiple of 100 XNA");
    else require2(left === 0n, "small recovery must consume the entire note");
    const created = left ? [seal(changeOf(request, input.decoded), money(left), state.D, state.AID)] : [];
    const dummy = encodeNote({
      domain: state.D,
      assetId: state.AID,
      owner: encodeField(1n),
      viewPub: Uint8Array.of(9, ...Array(31).fill(0)),
      amountAtomic: state.unit,
      rho: new Uint8Array(32)
    });
    const blob = left ? encodeC7Publication("T1", { cms: [created[0].cm], records: [created[0].record], nf: input.nf }) : new Uint8Array();
    const data = left ? c7PublicationHash("T1", blob) : unhex4(EMPTY_W_DATA, 32);
    const pay = poseidonBytes(concat7(utf86("NeuraiPoolC6/pay"), Uint8Array.of(payout.length), payout));
    const cm = left ? decodeField(created[0].cm) : 0n;
    Object.assign(state.input, {
      amount,
      pay: decodeField(pay),
      cm_change: cm,
      data_hash: decodeField(data),
      has_change: left ? 1 : 0,
      changeNote: Array.from(created[0]?.note ?? dummy),
      changeAmount: left || state.unit
    });
    return finish("W", state, created, blob, [decodeField(state.ctx), decodeField(input.root), decodeField(input.nf), amount, state.fee, decodeField(pay), cm, decodeField(data)], [input.resource], payout);
  }
  async function prove(prepared, { api, wasm, zkey, vk, signal, stage = () => {
  } }) {
    const expected = intents.get(prepared);
    const check = () => {
      require2(!signal?.aborted, "aborted locally; an exposed packet remains valid on chain");
      require2(expected !== void 0 && intents.get(prepared) === expected && fingerprint(prepared) === expected, "wallet intent changed after preparation");
    };
    check();
    const stable = structuredClone(prepared);
    require2(fingerprint(stable) === expected, "wallet intent changed after preparation");
    stage("Compute witness");
    check();
    const witness = { type: "mem" };
    await api.wtns.calculate(structuredClone(stable.input), wasm, witness);
    check();
    stage("Generate " + stable.operation + " proof");
    check();
    const result = structuredClone(await api.groth16.prove(zkey, witness, void 0, { singleThread: true }));
    check();
    require2(JSON.stringify(result.publicSignals.map(String)) === JSON.stringify(stable.publics), "public signals differ from wallet intent");
    stage("Verify " + stable.operation + " proof");
    check();
    require2(await api.groth16.verify(vk, structuredClone(result.publicSignals), structuredClone(result.proof)), "invalid generated proof");
    check();
    const packet = concat7(
      unhex4("4e4336504b540100", 8),
      stable.network,
      stable.pool,
      Uint8Array.of(OPS.indexOf(stable.operation), stable.publics.length),
      ...stable.publics.map((v) => encodeField(BigInt(v))),
      c7ProofBytes(result.proof),
      le(stable.blob.length, 2),
      stable.blob,
      Uint8Array.of(stable.payout.length),
      stable.payout,
      Uint8Array.of(stable.funding.length),
      stable.funding
    );
    require2(packet.length <= 4800, "packet size");
    return { packet, packetId: hex6(sha2562(concat7(utf86("NeuraiC6Packet"), packet))), proof: result.proof, publicSignals: result.publicSignals };
  }
  return { prepareDeposit, prepareTransfer, prepareWithdrawal, prove };
}

// src/c7-join.js
var hex7 = (b) => Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
var unhex5 = (s) => {
  if (typeof s !== "string" || !/^([0-9a-f]{2})*$/.test(s)) throw Error("Canonical hex required");
  return Uint8Array.from(s.match(/../g) ?? [], (x) => parseInt(x, 16));
};
var text3 = (s) => new TextEncoder().encode(s);
var cat = (...parts) => {
  const out = new Uint8Array(parts.reduce((n, x) => n + x.length, 0));
  let at = 0;
  for (const x of parts) {
    out.set(x, at);
    at += x.length;
  }
  return out;
};
var same3 = (a, b) => hex7(a) === hex7(b);
var decimal2 = (x) => typeof x === "bigint" ? String(x) : Array.isArray(x) ? x.map(decimal2) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, decimal2(v)])) : x;
var LE = (value, length) => {
  let n = BigInt(value);
  if (n < 0n) throw Error("Negative unsigned integer");
  const out = new Uint8Array(length);
  for (let i = 0; i < length; i++) {
    out[i] = Number(n & 255n);
    n >>= 8n;
  }
  if (n) throw Error("Integer overflow");
  return out;
};
var MAX_MONEY2 = 2100000000000000000n;
var money2 = (n, zero = false) => {
  if (typeof n !== "bigint" && !(typeof n === "string" && /^(0|[1-9][0-9]*)$/.test(n))) throw Error("Exact atomic amount required");
  n = BigInt(n);
  if (n < (zero ? 0n : 1n) || n > MAX_MONEY2) throw Error("Money range");
  return n;
};
var bytes5 = (value, length) => {
  if (!(value instanceof Uint8Array) || value.length !== length) throw Error("Byte length");
  return value;
};
var num = (b) => {
  const value = BigInt("0x" + hex7(bytes5(b, 32)));
  if (value >= 21888242871839275222246405745257275088548364400416034343698204186575808495617n) throw Error("Noncanonical Fr");
  return value;
};
var merkle = (leaf, index, path) => {
  if (!Number.isInteger(index) || index < 0 || index > 4294967295 || path.length !== 32) throw Error("Merkle shape");
  let value = num(leaf), i = BigInt(index);
  for (const sibling of path) {
    const other = num(sibling);
    value = poseidonPermutation(i & 1n ? [0n, other, value] : [0n, value, other])[0];
    i >>= 1n;
  }
  return encodeField(value);
};
function createC7JoinWallet({ expectedGenesis, expectedCommitment, kind = "xna" } = {}) {
  if (kind !== "xna") throw Error("C7 pools hold XNA");
  const pin = (value) => typeof value === "string" && /^[0-9a-f]{64}$/.test(value);
  if (!pin(expectedGenesis) || !pin(expectedCommitment)) throw Error("C7 J2 needs independently pinned genesis and commitment");
  const intents = /* @__PURE__ */ new WeakMap();
  let ready = false;
  const fingerprint = (p) => hex7(sha2562(cat(
    text3(JSON.stringify({ input: p.input, publics: p.publics, resources: p.resources })),
    p.blob,
    p.network,
    p.pool,
    p.created.note,
    p.created.cm,
    p.created.record
  )));
  function prepare({ manifest, domain, assetId, root, notes, fee, change }) {
    if (manifest?.profile !== C7_PROFILE) throw Error("Unsupported C7 J2 manifest profile");
    if (manifest.network !== expectedGenesis || manifest.commitment !== expectedCommitment) throw Error("C7 J2 manifest differs from pinned instance");
    const D = bytes5(domain, 32), AID = bytes5(assetId, 32), R = bytes5(root, 32), ctx = unhex5(manifest.context);
    if (hex7(poseidonBytes(cat(text3("NeuraiPoolCtx"), D, AID, LE(1n, 8), new Uint8Array(32)))) !== manifest.context) throw Error("C7 J2 domain/asset context mismatch");
    ready = true;
    if (num(R) === 0n || num(ctx) === 0n || notes?.length !== 2) throw Error("Join context");
    if (!Array.isArray(manifest.fees?.J2) || !manifest.fees.J2.some((v) => money2(String(v), true) === money2(fee, true))) throw Error("Manifest J2 fee level");
    fee = money2(fee, true);
    const opened = notes.map((row) => {
      const note = bytes5(row.note, 169), sk = bytes5(row.spendSecret, 32), decoded = decodeNote(note), cm = noteCommitment(note), nf = noteNullifier(note, sk);
      if (!same3(decoded.domain, D) || !same3(decoded.assetId, AID) || !same3(merkle(cm, row.index, row.path), R)) throw Error("Note instance or membership");
      return { note: note.slice(), sk: sk.slice(), decoded, cm, nf, index: row.index, path: row.path.map((x) => x.slice()) };
    });
    if (opened[0].index === opened[1].index || same3(opened[0].cm, opened[1].cm) || same3(opened[0].nf, opened[1].nf)) throw Error("Distinct real notes required");
    const total = money2(opened[0].decoded.amountAtomic + opened[1].decoded.amountAtomic), amount = money2(total - fee);
    const first = opened[0].decoded, own2 = { domain: hex7(D), asset_id: hex7(AID), owner: hex7(first.owner), view_pub: hex7(first.viewPub) };
    if (!(isC7Descriptor(change) && Object.keys(own2).every((k) => change[k] === own2[k]))) throw Error("C7 J2 needs the address of note 0");
    const created = sealC7Note({ descriptor: change, amountAtomic: amount });
    if (opened.some((x) => same3(x.cm, created.cm))) throw Error("Fresh output required");
    const blob = new Uint8Array(4096);
    blob.set([3, 1]);
    blob.set(opened[0].nf, 2);
    blob.set(opened[1].nf, 34);
    blob.set(created.cm, 66);
    blob.set(created.record.slice(0, 230), 98);
    if (blob[98] !== 2) throw Error("Note record framing");
    const P2 = poseidonBytes, dh = P2(cat(P2(cat(P2(text3("NeuraiPoolC6/J2/data")), blob.slice(0, 2048))), blob.slice(2048)));
    const publics = [num(ctx), num(R), ...opened.map((x) => num(x.nf)), num(dh), fee, num(created.cm)];
    const input = {
      ctx: num(ctx),
      D: Array.from(D),
      AID: Array.from(AID),
      unit: 1n,
      registryRoot: Array(32).fill(0),
      R: num(R),
      nf_0: publics[2],
      nf_1: publics[3],
      data_hash: publics[4],
      fee,
      cm: publics[6],
      sk: opened.map((x) => Array.from(x.sk)),
      spentNote: opened.map((x) => Array.from(x.note)),
      spentCm: opened.map((x) => num(x.cm)),
      spentAmount: opened.map((x) => x.decoded.amountAtomic),
      spentIndex: opened.map((x) => x.index),
      spentPath: opened.map((x) => x.path.map(num)),
      note: Array.from(created.note),
      amount
    };
    const prepared = {
      input: decimal2(input),
      publics: publics.map(String),
      blob,
      created,
      resources: opened.map((x) => ({ cm: hex7(x.cm), nf: hex7(x.nf) })),
      network: unhex5(manifest.network),
      pool: unhex5(manifest.commitment)
    };
    bytes5(prepared.network, 32);
    bytes5(prepared.pool, 32);
    intents.set(prepared, fingerprint(prepared));
    return prepared;
  }
  async function proveJoin(prepared, { api, wasm, zkey, vk, stage = () => {
  }, signal }) {
    const abort = () => {
      if (signal?.aborted) throw Error("Aborted locally; an exposed packet is not cancelled on chain");
    };
    const expected = intents.get(prepared);
    const checkIntent = () => {
      abort();
      if (expected === void 0 || fingerprint(prepared) !== expected) throw Error("Wallet intent changed after preparation");
    };
    checkIntent();
    const stable = structuredClone(prepared);
    if (fingerprint(stable) !== expected) throw Error("Wallet intent changed after preparation");
    stage("Compute witness");
    checkIntent();
    const witness = { type: "mem" };
    await api.wtns.calculate(structuredClone(stable.input), wasm, witness);
    checkIntent();
    stage("Generate J2 proof");
    checkIntent();
    const result = structuredClone(await api.groth16.prove(zkey, witness, void 0, { singleThread: true }));
    checkIntent();
    if (JSON.stringify(result.publicSignals.map(String)) !== JSON.stringify(stable.publics)) throw Error("Public signals differ from wallet intent");
    stage("Verify J2 proof");
    checkIntent();
    if (!await api.groth16.verify(vk, structuredClone(result.publicSignals), structuredClone(result.proof))) throw Error("Invalid generated proof");
    checkIntent();
    const proof = c7ProofBytes(result.proof), fields = result.publicSignals.map((v) => encodeField(BigInt(v)));
    bytes5(stable.network, 32);
    bytes5(stable.pool, 32);
    const packet = cat(unhex5("4e4336504b540200"), stable.network, stable.pool, Uint8Array.of(5, 7), ...fields, proof, LE(4096, 2), stable.blob, Uint8Array.of(0, 0));
    if (packet.length !== 4526) throw Error("J2 packet length");
    return { packet, packetId: hex7(sha2562(cat(text3("NeuraiC6Packet"), packet))), proof: result.proof, publicSignals: result.publicSignals };
  }
  return { prepare, prove: (...args) => {
    if (!ready) throw Error("Prepare a pinned J2 first");
    return proveJoin(...args);
  } };
}

// src/c7-pool-store.js
var C7_POOL_HEAD_TYPE = "neurai-c7-pool-head-v1";
var digest = (text4) => c7HexOf(sha2562(new TextEncoder().encode(text4)));
var isName = (v) => typeof v === "string" && /^[0-9a-f]{64}$/.test(v);
var C7PoolStore = class {
  #store;
  #identity;
  /** `store` is the application's store; `identity` seals and opens the head. */
  constructor({ store, identity, deployment, assertLive = () => {
  } }) {
    if (!store?.read || !store?.compareAndSwap || !identity?.sealCheckpoint || !identity?.openCheckpoint || !identity?.checkpointStoreId) throw Error("C7 pool store: an encrypted compare-and-swap store is required");
    this.#store = store;
    this.#identity = identity;
    this.assertLive = assertLive;
    this.deployment = deployment;
    this.scope = digest(JSON.stringify(deployment));
    this.account = digest(identity.checkpointStoreId() + ":" + this.scope);
    this.headKey = "c7-pool-head-v1:" + this.account;
    this.cipher = null;
    this.damaged = /* @__PURE__ */ new Map();
    this.stats = { reads: 0, readBytes: 0, writes: 0, writtenBytes: 0, removed: 0 };
  }
  stateKey(name) {
    return "c7-pool-state-v1:" + name;
  }
  pageKey(name) {
    return "c7-pool-page-v1:" + this.account + ":" + name;
  }
  get canRemove() {
    return typeof this.#store.remove === "function";
  }
  /** The head, or null when there is none or it cannot be opened: a damaged head is a wallet without pool state. */
  async readHead() {
    this.assertLive();
    const cipher = await this.#store.read(this.headKey);
    this.assertLive();
    this.cipher = cipher;
    if (cipher === null) return null;
    this.stats.reads++;
    this.stats.readBytes += cipher.length;
    try {
      const value = this.#identity.openCheckpoint(cipher);
      return value?.type === C7_POOL_HEAD_TYPE && value.scope === this.scope ? value : null;
    } catch {
      return null;
    }
  }
  /** True when the head in the store is not the one read or published last: another tab or process published. */
  async headChanged() {
    this.assertLive();
    const cipher = await this.#store.read(this.headKey);
    this.assertLive();
    return cipher !== this.cipher;
  }
  /** Swaps the head read last for `value`. False when another tab or process published first. */
  async publish(value) {
    const replacement = this.#identity.sealCheckpoint({ ...value, type: C7_POOL_HEAD_TYPE, scope: this.scope });
    this.assertLive();
    const written = await this.#store.compareAndSwap(this.headKey, this.cipher, replacement);
    this.assertLive();
    if (written) {
      this.cipher = replacement;
      this.stats.writes++;
      this.stats.writtenBytes += replacement.length;
    }
    return written;
  }
  async #read(key, name) {
    if (!isName(name)) throw Error("C7 pool store: entry name");
    this.assertLive();
    const text4 = await this.#store.read(key);
    this.assertLive();
    if (text4 === null) return null;
    this.stats.reads++;
    this.stats.readBytes += text4.length;
    const bytes6 = c7FromBase64(text4);
    if (bytes6 && c7Sha256Hex(bytes6) === name) return bytes6;
    this.damaged.set(key, text4);
    return null;
  }
  async #write(key, name, bytes6) {
    if (c7Sha256Hex(bytes6) !== name) throw Error("C7 pool store: an entry is named by its SHA-256");
    const text4 = c7Base64(bytes6);
    this.assertLive();
    let written = await this.#store.compareAndSwap(key, null, text4);
    this.assertLive();
    if (written) {
      this.stats.writes++;
      this.stats.writtenBytes += text4.length;
      return;
    }
    const current = await this.#store.read(key);
    this.assertLive();
    if (current === null) {
      written = await this.#store.compareAndSwap(key, null, text4);
      this.assertLive();
    } else {
      const bytesThere = c7FromBase64(current);
      if (bytesThere && c7Sha256Hex(bytesThere) === name) return;
      written = await this.#store.compareAndSwap(key, current, text4);
      this.assertLive();
    }
    if (!written) throw Error("C7 pool store: an entry changed while it was written; retry");
    this.damaged.delete(key);
    this.stats.writes++;
    this.stats.writtenBytes += text4.length;
  }
  /** The state part named `name` (the SHA-256 the node lists), or null when it is not kept or is damaged. */
  readState(name) {
    return this.#read(this.stateKey(name), name);
  }
  writeState(name, bytes6) {
    return this.#write(this.stateKey(name), name, bytes6);
  }
  readPage(name) {
    return this.#read(this.pageKey(name), name);
  }
  writePage(name, bytes6) {
    return this.#write(this.pageKey(name), name, bytes6);
  }
  /** The keys of the scan caches of versions before 0.5.0, which the pool state replaces. */
  get legacyKeys() {
    const id = this.#identity.checkpointStoreId(), d = this.deployment;
    return ["c6-scan-state-v2:" + digest(id + ":" + this.scope), "c6-scan-prefix-v1:" + digest(id + ":" + d.genesis + ":" + d.commitment)];
  }
  /** Removes those caches, once the pool state is kept. False when they stay. */
  async removeLegacy() {
    if (!this.canRemove) return false;
    for (const key of this.legacyKeys) {
      this.assertLive();
      let removed;
      try {
        removed = await this.#store.remove(key);
      } catch {
        this.assertLive();
        return false;
      }
      this.assertLive();
      if (removed === false) return false;
    }
    return true;
  }
  /** Removes pages of this account that no head names any more. True when their names need not be kept: they were
   * removed, or the store keeps its entries. False when a removal failed: they are tried again later. */
  async removePages(names) {
    if (!this.canRemove) return true;
    for (const name of names) {
      if (!isName(name)) continue;
      this.assertLive();
      let removed;
      try {
        removed = await this.#store.remove(this.pageKey(name));
      } catch {
        this.assertLive();
        return false;
      }
      this.assertLive();
      if (removed === false) return true;
      this.stats.removed++;
    }
    return true;
  }
};

// src/c7-scan.js
var hex8 = c7HexOf;
function demand3(ok, why) {
  if (!ok) throw Error("C7 scan: " + why);
}
function agree(ok, why) {
  if (!ok) throw Object.assign(Error("C7 scan: " + why), { code: "C7_KEPT_MISMATCH" });
}
var moved = () => Object.assign(Error("C7 scan: chain changed during scan; retry"), { code: "C7_CHAIN_MOVED" });
function unhex6(s) {
  demand3(typeof s === "string" && /^(?:[0-9a-f]{2})*$/.test(s), "canonical hex");
  return c7BytesOf(s);
}
function concat8(...parts) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}
var same4 = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
var isHash2 = (v) => typeof v === "string" && /^[0-9a-f]{64}$/.test(v);
var ZERO_HASH = "00".repeat(32);
function compactSize(n) {
  if (n < 253) return Uint8Array.of(n);
  return Uint8Array.of(253, n & 255, n >> 8);
}
function tagged2(tag, value) {
  const t = sha2562(new TextEncoder().encode(tag));
  return sha2562(concat8(t, t, value));
}
function control(script, raw, C) {
  const path = unhex6(raw);
  demand3(path[0] === 1 && path.length >= 1 && (path.length - 1) % 32 === 0 && path.length <= 1 + 32 * 128, "MAST control shape");
  const bytes6 = unhex6(script);
  let root = tagged2("NeuraiAuthLeaf", concat8(Uint8Array.of(1), compactSize(bytes6.length), bytes6));
  for (let at = 1; at < path.length; at += 32) {
    const other = path.slice(at, at + 32);
    root = tagged2("NeuraiAuthBranch", hex8(root) < hex8(other) ? concat8(root, other) : concat8(other, root));
  }
  demand3(hex8(tagged2("NeuraiAuthScript", concat8(Uint8Array.of(4, 0), root))) === C, "MAST commitment");
}
function c7PoolTransportId(genesis, outpoint) {
  demand3(/^[0-9a-f]{64}$/.test(genesis) && /^[0-9a-f]{64}:\d{1,10}$/.test(outpoint), "pool transport id inputs");
  const [txid, vout] = outpoint.split(":"), tag = new TextEncoder().encode("Neurai/privacy-pool/transport/v1"), n = Number(vout);
  demand3(n <= 4294967295, "pool transport id inputs");
  const body = concat8(Uint8Array.of(tag.length), tag, unhex6(genesis).reverse(), unhex6(txid).reverse(), Uint8Array.of(n & 255, n >>> 8 & 255, n >>> 16 & 255, n >>> 24));
  return hex8(sha2562(sha2562(body)).reverse());
}
var MAX_C7_POOL_CHUNK_BYTES = 1048576;
function c7PoolChunkFiles({ baseUrl, fetchChunk, maxBytes = MAX_C7_POOL_CHUNK_BYTES } = {}) {
  demand3(typeof fetchChunk === "function" || typeof baseUrl === "string", "chunk files location");
  demand3(Number.isSafeInteger(maxBytes) && maxBytes > 0, "chunk files limit");
  const get = fetchChunk ?? ((name) => fetch(new URL(name, baseUrl)));
  return async ({ hash: name }) => {
    const response = await get(name + ".bin");
    if (!response?.ok) return null;
    if (!response.body?.getReader) {
      const whole = new Uint8Array(await response.arrayBuffer());
      return whole.length <= maxBytes ? whole : null;
    }
    const reader = response.body.getReader(), parts = [];
    let size = 0;
    for (; ; ) {
      const { value, done } = await reader.read();
      if (done) break;
      if ((size += value.length) > maxBytes) {
        await reader.cancel();
        return null;
      }
      parts.push(value);
    }
    return concat8(...parts);
  };
}
var BURN = { mainnet: "NbURNXXXXXXXXXXXXXXXXXXXXXXXT65Gdr", testnet: "tBURNXXXXXXXXXXXXXXXXXXXXXXXVZLroy", regtest: "tBURNXXXXXXXXXXXXXXXXXXXXXXXVZLroy" };
function checkC7Birth(tx, d, network) {
  demand3(/^[0-9a-f]{64}:\d{1,10}$/.test(d.emission), "C7 emission");
  const [txid, vout] = d.emission.split(":");
  demand3(tx.vin?.some((i) => i.txid === txid && i.vout === Number(vout)), "C7 birth must spend the emission");
  const identity = tx.vout?.[0]?.scriptPubKey?.asset?.name;
  demand3(typeof identity === "string" && identity.includes("#"), "C7 birth state carries the identity");
  const owner = identity.slice(0, identity.indexOf("#")) + "!";
  demand3(tx.vout.some((o) => o.scriptPubKey?.asset?.name === owner && JSON.stringify(o.scriptPubKey?.addresses) === JSON.stringify([BURN[network]])), "C7 birth must burn " + owner);
}
function statement(tx, d) {
  const w = tx.inputs[0]?.witness;
  demand3(w?.[0] === "10", "NoAuth MAST witness");
  const leaf = d.leaves.find((l) => l.script === w.at(-2));
  demand3(leaf && w.length === leaf.args.length + 3, "leaf/witness layout");
  control(leaf.script, w.at(-1), d.commitment);
  const args = Object.fromEntries(leaf.args.map((name, i) => [name, w[i + 1]]));
  const raw = unhex6([0, 1, 2, 3, 4].map((i) => args["tree" + i]).join(""));
  const form = leaf.form, join3 = form === "J2", deposit = form.startsWith("D");
  const count = deposit || join3 || form === "W_partial_change" ? 1 : /^T[1-3]$/.test(form) ? Number(form[1]) : 0;
  const length = join3 ? 9824 : 324 + 32 * count + 3144 * count + 1024 * Number(count > 0) + (deposit ? 0 : 3148);
  demand3(raw.length === length && raw[0] === (join3 ? 3 : 2) && raw[1] === C7_POOL_FORMS.indexOf(form), "transcript profile/form/length");
  const old = hex8(raw.slice(2, 147)), next = hex8(raw.slice(147, 292));
  const nfs = deposit ? [] : [raw.slice(292, 324), ...join3 ? [raw.slice(324, 356)] : []];
  demand3(nfs.every((v) => decodeField(v) !== 0n) && new Set(nfs.map(hex8)).size === nfs.length, "distinct nonzero nullifiers");
  let cms = [], records = [];
  if (count) {
    const blob = unhex6(args.chunk1 + args.chunk2);
    if (join3) {
      demand3(blob.length === 4096 && blob[0] === 3 && blob[1] === 1 && blob[98] === 2 && blob.slice(328).every((v) => v === 0), "J2 publication");
      demand3(nfs.every((nf, i) => same4(nf, blob.slice(2 + 32 * i, 34 + 32 * i))), "J2 publication nullifiers");
      cms = [blob.slice(66, 98)];
      records = [blob.slice(98, 328)];
    } else {
      const parsed = decodeC7Publication(deposit ? "D0" : form === "W_partial_change" ? "T1" : form, blob);
      cms = parsed.cms;
      records = parsed.records;
      demand3(deposit || same4(parsed.nf, nfs[0]), "publication nullifier");
    }
    const offset = join3 ? 356 : 324;
    demand3(cms.every((cm, i) => decodeField(cm) !== 0n && same4(cm, raw.slice(offset + 32 * i, offset + 32 * (i + 1)))), "publication commitment");
  }
  const rootIndex = deposit ? null : new DataView(raw.buffer, raw.byteOffset, raw.byteLength).getUint32(join3 ? 388 : 324 + 32 * count, true);
  return { form, old, next, cms, records, nfs, rootIndex, transcript: hex8(raw), root: deposit ? null : unhex6(args.R) };
}
var SEAL = 150;
var SIZE = 1024;
var MAX_PIECES = 8;
var MAX_GARBAGE = 256;
var SUB2 = C7_SUBTREE_LEAVES;
var frontierOut = (f) => ({ count: f.count, ommers: f.ommers.map(hex8) });
function frontierIn(j) {
  demand3(j && Number.isSafeInteger(j.count) && j.count >= 0 && j.count < 2 ** 32 && Array.isArray(j.ommers) && j.ommers.length === popcount(j.count) && j.ommers.every(isHash2), "saved frontier");
  return { count: j.count, ommers: j.ommers.map((o) => c7BytesOf(o, 32)) };
}
var countsOk = (c) => !!c && ["notes", "nfs", "seen", "history"].every((k) => Number.isSafeInteger(c[k]) && c[k] >= 0 && c[k] < 2 ** 32) && (c.mode === 0 || c.mode === 1);
var blockOk = (b) => !!b && Number.isSafeInteger(b.height) && b.height >= 0 && isHash2(b.hash);
var pointOk = (p) => typeof p === "string" && /^[0-9a-f]{64}:\d{1,10}$/.test(p);
var noteOut = (n) => ({
  position: n.position,
  sequence: n.sequence,
  height: n.height,
  txid: n.txid,
  block: n.block,
  cm: hex8(n.cm),
  note: hex8(n.note),
  nf: hex8(n.nf),
  amountAtomic: n.amountAtomic,
  address: n.address,
  spent: n.spent
});
function noteIn(j) {
  demand3(j && Number.isSafeInteger(j.position) && j.position >= 0 && Number.isSafeInteger(j.sequence) && j.sequence >= 1 && (j.height === null || Number.isSafeInteger(j.height)) && (j.txid === null || isHash2(j.txid)) && (j.block === null || isHash2(j.block)) && isHash2(j.cm) && isHash2(j.nf) && typeof j.note === "string" && /^(?:[0-9a-f]{2})+$/.test(j.note) && /^[1-9][0-9]*$/.test(j.amountAtomic) && j.address && Number.isSafeInteger(j.address.chain) && Number.isSafeInteger(j.address.index) && (j.spent === null || Number.isSafeInteger(j.spent.sequence) && j.spent.sequence > j.sequence && (j.spent.txid === null || isHash2(j.spent.txid))), "saved note");
  return { ...j, cm: c7BytesOf(j.cm, 32), nf: c7BytesOf(j.nf, 32), note: c7BytesOf(j.note), address: { chain: j.address.chain, index: j.address.index } };
}
function readHead(h, poolId) {
  demand3(h.version === 1 && h.pool === poolId && (h.size === null || Number.isSafeInteger(h.size) && h.size >= 1 && h.size <= 65536), "saved pool");
  const s = h.sealed, e = h.end;
  demand3(s && Number.isSafeInteger(s.chunks) && s.chunks >= 0 && (s.chunks === 0 || h.size !== null) && countsOk(s.counts) && s.chunks === 0 === (h.index === null) && (h.index === null || isHash2(h.index)) && (h.caps === null || isHash2(h.caps)), "saved sealed point");
  demand3(s.point === null || blockOk(s.point.block) && (s.point.point === null || pointOk(s.point.point)), "saved sealed block");
  demand3(Array.isArray(h.pieces) && h.pieces.length <= 64 && h.pieces.every((p) => isHash2(p.name) && Number.isSafeInteger(p.count) && p.count >= 1), "saved tail");
  demand3(e && countsOk(e.counts) && (e.point === null || pointOk(e.point)) && (e.block === null || blockOk(e.block)) && Array.isArray(e.publications) && e.publications.length <= 3 && (e.sealAt === null || Number.isSafeInteger(e.sealAt)), "saved end");
  for (const p of e.publications) demand3(Number.isSafeInteger(p.height) && Number.isSafeInteger(p.notes) && Number.isSafeInteger(p.history) && isHash2(p.root), "saved publication");
  demand3(h.bound === null || typeof h.bound.opening === "string" && h.bound.opening.length === 290 && typeof h.bound.stateScript === "string" && (h.bound.reserve === null || /^[0-9]+$/.test(h.bound.reserve.atomic) && typeof h.bound.reserve.script === "string" && pointOk(h.bound.reserve.point)), "saved state");
  demand3(h.detection && Array.isArray(h.detection.chunks) && h.detection.chunks.every((r) => Array.isArray(r) && r.length === 2 && Number.isSafeInteger(r[0]) && r[1] >= r[0]), "saved detection");
  demand3(Array.isArray(h.notes) && Array.isArray(h.garbage) && h.garbage.every(isHash2), "saved notes");
  demand3(h.capsCounts && Number.isSafeInteger(h.capsCounts.notes) && Number.isSafeInteger(h.capsCounts.history), "saved subtree roots");
  demand3(Array.isArray(h.levels) && h.levels.length <= 2 && h.levels.every((s2) => s2 && Number.isSafeInteger(s2.sequence) && s2.sequence >= 0 && [s2.nfs, s2.seen].every((names) => Array.isArray(names) && names.length >= 1 && names.length <= 32768 && names.every(isHash2))), "saved levels");
  const st = h.detection.status;
  demand3(st == null || typeof st.complete === "boolean" && Number.isSafeInteger(st.from) && (st.birth === null || Number.isSafeInteger(st.birth)) && Number.isSafeInteger(st.chunks), "saved detection status");
  return { ...h, detection: { chunks: h.detection.chunks, status: st ?? null }, notes: h.notes.map(noteIn), sealedFrontiers: { notes: frontierIn(s.notes), history: frontierIn(s.history) }, endFrontiers: { notes: frontierIn(e.notes), history: frontierIn(e.history) } };
}
var ranges = {
  has: (list, k) => list.some(([a, b]) => k >= a && k <= b),
  add(list, k) {
    if (ranges.has(list, k)) return list;
    const out = [...list, [k, k]].sort((x, y) => x[0] - y[0]), merged = [];
    for (const r of out) {
      const last = merged.at(-1);
      if (last && r[0] <= last[1] + 1) last[1] = Math.max(last[1], r[1]);
      else merged.push([...r]);
    }
    return merged;
  },
  below: (list, k) => list.flatMap(([a, b]) => a >= k ? [] : [[a, Math.min(b, k - 1)]])
};
async function syncPool(o) {
  const {
    rpc,
    deployment,
    identity,
    reserved = [],
    signal,
    onProgress,
    onState,
    strategy,
    checkpointStore,
    chunkSource,
    historyPageLimit = 20,
    rowsPageLimit = 1e3,
    fallback = false,
    birthHeight = null,
    detectionBudgetMs = Infinity,
    until = "ready",
    viewTags
  } = o;
  const d = validateC7Deployment(deployment);
  demand3(Number.isSafeInteger(historyPageLimit) && historyPageLimit >= 1 && historyPageLimit <= 1e3, "history page limit");
  demand3(Number.isSafeInteger(rowsPageLimit) && rowsPageLimit >= 1 && rowsPageLimit <= 1e3, "rows page limit");
  demand3(chunkSource === void 0 || typeof chunkSource === "function", "chunk source");
  demand3(birthHeight === null || Number.isSafeInteger(birthHeight) && birthHeight >= 0, "birth height");
  demand3(detectionBudgetMs === Infinity || Number.isFinite(detectionBudgetMs) && detectionBudgetMs >= 0, "detection budget");
  demand3(until === "ready" || until === "provisional", "scan goal");
  demand3(viewTags === void 0 || viewTags === null || typeof viewTags.matches === "function", "view tags");
  demand3(o.pool === void 0 || o.pool instanceof C7PoolState, "pool state");
  const { sealRows = SIZE, sealConfirmations = SEAL, levelsEvery = C7_LEVELS_EVERY } = o;
  demand3(Number.isSafeInteger(sealRows) && sealRows >= 1 && sealRows <= 65536 && Number.isSafeInteger(sealConfirmations) && sealConfirmations >= 1, "sealing");
  demand3(Number.isSafeInteger(levelsEvery) && levelsEvery >= 1, "level sets");
  const check = () => {
    demand3(!signal?.aborted, "cancelled");
  };
  check();
  identity.recipient();
  demand3(identity.generation === "c7", "C7 pool needs a C7 wallet identity");
  const progress = (p) => onProgress?.(p);
  const capability = await rpc("getblockchaininfo");
  demand3(capability?.zk_portable_tree?.active_for_next_block === true, "portable public-tree rules inactive");
  demand3(await rpc("getblockhash", [0]) === d.genesis, "wrong genesis");
  const height = await rpc("getblockcount"), tip = await rpc("getblockhash", [height]);
  demand3(Number.isSafeInteger(height) && height >= d.anchor.height && isHash2(tip), "tip");
  const poolId = c7PoolTransportId(d.genesis, d.anchor.outpoint), [birthTxid, birthVout] = d.anchor.outpoint.split(":"), pool = { txid: birthTxid, vout: Number(birthVout) };
  const anchors = /* @__PURE__ */ new Map([[height, tip]]);
  const remember = (h, hash3) => {
    if (anchors.has(h) && anchors.get(h) !== hash3) throw moved();
    anchors.set(h, hash3);
  };
  const S = o.pool ?? new C7PoolState();
  const store = new C7PoolStore({ store: checkpointStore ?? S.memoryStore, identity, deployment: d, assertLive: check });
  S.attach(store.account + "|" + poolId, store);
  S.levelsEvery = levelsEvery;
  const initial = c7OpeningCounts(d.anchor.opening);
  demand3(initial.notes === 0 && initial.history === 0 && same4(initial.notesRoot, new C7AppendTree().root) && same4(initial.historyRoot, new C7AppendTree().root), "zero-note birth required");
  let head = await store.readHead();
  if (head) {
    try {
      head = readHead(head, poolId);
    } catch {
      head = null;
    }
  }
  const own2 = /* @__PURE__ */ new Map(), ownByNf = /* @__PURE__ */ new Map();
  let tested = [], garbage = [], indexChanged = false;
  let dropped = [];
  if (head && o.ignoreKept) {
    dropped = [...head.garbage, head.index, head.caps, ...head.pieces.map((p) => p.name), ...head.levels.flatMap((s) => [...s.nfs, ...s.seen])].filter(Boolean);
    head = null;
  }
  const fetched = /* @__PURE__ */ new Map();
  let detectionStatus = head?.detection?.status ?? null;
  const addOwn = (n) => {
    own2.set(n.position, n);
    ownByNf.set(hex8(n.nf), n);
  };
  function startFresh() {
    S.clear();
    S.attach(store.account + "|" + poolId, store);
    S.cipher = store.cipher;
    S.sealedCounts = { notes: 0, nfs: initial.nfs, seen: initial.seen, history: 0, mode: initial.mode };
    S.nfs = initial.nfs;
    S.seen = initial.seen;
    S.mode = initial.mode;
    S.point = d.anchor.outpoint;
    S.pointBlock = { height: d.anchor.height, hash: d.anchor.hash };
    S.bound = { opening: d.anchor.opening, stateScript: d.anchor.script, reserve: null };
    S.capsCounts = { notes: 0, history: 0 };
  }
  if (!head) {
    demand3(await rpc("getblockhash", [d.anchor.height]) === d.anchor.hash, "birth reorganized");
    const birth2 = await rpc("getblock", [d.anchor.hash, 2]);
    demand3(birth2.hash === d.anchor.hash && birth2.height === d.anchor.height && birth2.tx?.find((tx) => tx.txid === birthTxid)?.vout?.[0]?.scriptPubKey?.hex === d.anchor.script, "birth UTXO");
    checkC7Birth(birth2.tx.find((tx) => tx.txid === birthTxid), d, identity.network);
    garbage = dropped;
    startFresh();
  } else {
    for (const n of head.notes) addOwn(n);
    tested = head.detection.chunks;
    garbage = head.garbage;
    if (S.cipher !== store.cipher) {
      const kept = { world: S.world, levelsPending: S.levelsPending };
      S.clear();
      S.attach(store.account + "|" + poolId, store);
      S.world = kept.world;
      S.levelsPending = kept.levelsPending;
      S.levels = head.levels.map((s) => ({ sequence: s.sequence, nfs: [...s.nfs], seen: [...s.seen] }));
      S.size = head.size;
      S.chunkCount = head.sealed.chunks;
      S.chunks = head.sealed.chunks ? null : [];
      S.indexName = head.index;
      S.capsName = head.caps;
      S.sealedCounts = head.sealed.counts;
      S.sealedFrontiers = head.sealedFrontiers;
      S.sealedPoint = head.sealed.point;
      S.pieces = head.pieces.map((p, i, all) => ({ name: p.name, count: p.count, first: S.sealedSequence + all.slice(0, i).reduce((n, q) => n + q.count, 0) }));
      S.tailRows = S.pieces.length ? null : [];
      S.fresh = [];
      const capsFrom = (f) => Math.floor(f.count / SUB2);
      S.notes = new C7AppendTree(head.endFrontiers.notes, new C7Values(), capsFrom(head.endFrontiers.notes));
      S.history = new C7AppendTree(head.endFrontiers.history, new C7Values(), capsFrom(head.endFrontiers.history));
      const c = head.end.counts;
      S.nfs = c.nfs;
      S.seen = c.seen;
      S.mode = c.mode;
      demand3(S.notes.count === c.notes && S.history.count === c.history, "saved end counts");
      S.point = head.end.point;
      S.pointBlock = head.end.block;
      S.bound = head.bound;
      S.publications = head.end.publications.map((p) => ({ ...p, root: c7BytesOf(p.root, 32) }));
      S.capsCounts = head.capsCounts;
      S.sealAt = head.end.sealAt;
      S.cipher = store.cipher;
    }
    if (garbage.length && await store.removePages(garbage)) garbage = [];
  }
  S.capsCounts ??= { notes: 0, history: 0 };
  S.fetchState = (k, name) => fetchPart(k, name, "state");
  let unsettled = 0, lastRow = null, lastRecords = null, needsBinding = !S.bound, changed = false;
  function forgetAfter(sequence) {
    for (const [position, n] of [...own2]) if (n.sequence > sequence) {
      own2.delete(position);
      ownByNf.delete(hex8(n.nf));
    }
    for (const n of own2.values()) if (n.spent && n.spent.sequence > sequence) n.spent = null;
  }
  function notePublication(row, notes2, index, root) {
    const list = S.publications, last = list.at(-1), entry = { height: row.height, notes: notes2, history: index, root };
    if (last && last.height === row.height) list[list.length - 1] = entry;
    else {
      list.push(entry);
      if (list.length > 3) list.shift();
    }
  }
  function detectRow(kept, records, firstPosition) {
    if (!records?.length) return;
    const entries = records.map((record2, i) => ({ record: record2, cm: kept.cms[i] }));
    const found = typeof identity.scanRecords === "function" ? identity.scanRecords(entries) : entries.flatMap((e, position) => {
      const owned = identity.openRecord(e.record, e.cm);
      return owned ? [{ position, owned, address: owned.address }] : [];
    });
    for (const f of found) {
      const position = firstPosition + f.position;
      if (own2.has(position)) continue;
      addOwn({
        position,
        sequence: kept.sequence,
        height: kept.height,
        txid: kept.txid,
        block: kept.block,
        cm: f.owned.cm.slice(),
        note: f.owned.note.slice(),
        nf: f.owned.nf.slice(),
        amountAtomic: String(f.owned.amountAtomic),
        address: f.address ?? f.owned.address,
        spent: null
      });
      changed = true;
    }
  }
  function spendRow(kept) {
    for (const nf of kept.nfs) {
      const n = ownByNf.get(hex8(nf));
      if (n && !n.spent) {
        n.spent = { sequence: kept.sequence, txid: kept.txid ?? null };
        changed = true;
      }
    }
  }
  function applyRow(row) {
    const f = C7_POOL_FORMS.indexOf(row.form);
    demand3(f >= 0 && S.mode === Number(f !== 0), "pool row mode");
    if (f >= 2) demand3(row.rootIndex < S.history.count, "historical root binding");
    const firstPosition = S.notes.count;
    for (const cm of row.cms) S.notes.append(cm);
    S.nfs += row.nfs.length;
    S.seen += row.cms.length;
    let root = null;
    if (row.cms.length) {
      root = row.noteRoot ?? S.notes.root;
      S.history.append(root);
    }
    S.mode = Number(f !== 7);
    const kept = { sequence: S.sequence + 1, height: row.height, block: row.block ?? null, txid: row.txid, form: row.form, rootIndex: row.rootIndex, nfs: row.nfs, cms: row.cms, noteRoot: root };
    S.fresh.push(kept);
    if (root) notePublication(kept, S.notes.count, S.history.count - 1, root);
    spendRow(kept);
    detectRow(kept, row.records, firstPosition);
    S.point = kept.txid + ":0";
    S.pointBlock = { height: kept.height, hash: kept.block };
    lastRow = kept;
    lastRecords = row.records ?? null;
    changed = true;
    return kept;
  }
  function applyPartRow(columns, i, sequence) {
    const f = columns.forms[i];
    demand3(S.mode === Number(f !== 0), "pool row mode");
    if (f >= 2) demand3(columns.rootIndexes[i] < S.history.count, "historical root binding");
    const [c0, c1] = columns.cmsOf(i), [n0, n1] = columns.nfsOf(i);
    for (let c = c0; c < c1; c++) S.notes.append(columns.cms.subarray(32 * c, 32 * c + 32));
    S.nfs += n1 - n0;
    S.seen += c1 - c0;
    if (c1 > c0) {
      const r = columns.rootEnd[i] - 1;
      S.history.append(columns.roots.subarray(32 * r, 32 * r + 32));
    }
    S.mode = Number(f !== 7);
    if (ownByNf.size) for (let n = n0; n < n1; n++) {
      const note = ownByNf.get(hex8(columns.nfs.subarray(32 * n, 32 * n + 32)));
      if (note && !note.spent) note.spent = { sequence, txid: null };
    }
  }
  async function cutTail(keep) {
    const tail = await S.loadTail();
    let at = 0, base = null;
    const pieces = [];
    for (const piece of S.pieces) {
      if (at + piece.count > keep) break;
      pieces.push(piece);
      at += piece.count;
      base = piece.end;
    }
    for (const piece of S.pieces.slice(pieces.length)) garbage.push(piece.name);
    const sc = S.sealedCounts, frontier = base ?? { notes: S.sealedFrontiers.notes, history: S.sealedFrontiers.history, nfs: sc.nfs, seen: sc.seen, mode: sc.mode };
    S.notes = new C7AppendTree(frontier.notes, new C7Values(), Math.floor(frontier.notes.count / SUB2));
    S.history = new C7AppendTree(frontier.history, new C7Values(), Math.floor(frontier.history.count / SUB2));
    S.nfs = frontier.nfs;
    S.seen = frontier.seen;
    S.mode = frontier.mode;
    S.pieces = pieces;
    S.tailRows = tail.slice(0, at);
    S.fresh = [];
    S.publications = [];
    let notes2 = S.sealedCounts.notes, history = S.sealedCounts.history;
    for (const row of S.tailRows) {
      notes2 += row.cms.length;
      if (row.noteRoot) notePublication(row, notes2, history++, row.noteRoot);
    }
    for (const row of tail.slice(at, keep)) {
      for (const cm of row.cms) S.notes.append(cm);
      S.nfs += row.nfs.length;
      S.seen += row.cms.length;
      if (row.noteRoot) {
        S.history.append(row.noteRoot);
        notePublication(row, S.notes.count, S.history.count - 1, row.noteRoot);
      }
      S.mode = Number(row.form !== "W_full_no_change");
      S.fresh.push(row);
    }
    const last = keep ? tail[keep - 1] : null;
    S.point = last ? last.txid + ":0" : S.sealedPoint?.point ?? (S.chunkCount ? null : d.anchor.outpoint);
    S.pointBlock = last ? { height: last.height, hash: last.block } : S.sealedPoint?.block ?? { height: d.anchor.height, hash: d.anchor.hash };
    S.bound = !last && !S.chunkCount ? { opening: d.anchor.opening, stateScript: d.anchor.script, reserve: null } : null;
    needsBinding = !!(last || S.chunkCount);
    lastRow = last;
    lastRecords = null;
    S.cutIndexed(S.sequence);
    S.capsCounts = { notes: -1, history: -1 };
    S.sealAt = null;
    forgetAfter(S.sequence);
    changed = true;
  }
  async function cutChunks(k) {
    if (k === 0) {
      const keep = { garbage: [...garbage, ...S.pieces.map((p) => p.name), ...S.indexName ? [S.indexName] : [], ...S.capsName ? [S.capsName] : [], ...S.dropIndexed(), ...S.dropped] };
      startFresh();
      own2.clear();
      ownByNf.clear();
      tested = [];
      detectionStatus = null;
      garbage = keep.garbage;
      indexChanged = true;
      changed = true;
      return;
    }
    detectionStatus = null;
    const chunks = await S.loadIndex(), start = chunks[k].start;
    await S.loadCaps();
    const caps = { notes: S.notes.subtreeRoots, history: S.history.subtreeRoots };
    for (const piece of S.pieces) garbage.push(piece.name);
    S.chunks = chunks.slice(0, k);
    S.chunkCount = k;
    for (const key of [...S.parts.keys()]) if (key >= k) S.parts.delete(key);
    S.sealedCounts = { notes: start.notes, nfs: start.nfs, seen: start.seen, history: start.history, mode: start.mode };
    S.pieces = [];
    S.tailRows = [];
    S.fresh = [];
    S.notes = await C7AppendTree.at(start.notes, caps.notes, (a, b) => S.leaves("notes", a, b));
    S.history = await C7AppendTree.at(start.history, caps.history, (a, b) => S.leaves("history", a, b));
    S.sealedFrontiers = { notes: S.notes.frontier, history: S.history.frontier };
    S.nfs = start.nfs;
    S.seen = start.seen;
    S.mode = start.mode;
    S.sealedPoint = { point: null, block: { height: chunks[k - 1].last_height, hash: chunks[k - 1].last_block } };
    S.point = null;
    S.pointBlock = S.sealedPoint.block;
    S.bound = null;
    S.publications = [];
    S.cutIndexed(k * S.size);
    needsBinding = true;
    lastRow = null;
    lastRecords = null;
    S.capsCounts = { notes: -1, history: -1 };
    S.sealAt = null;
    tested = ranges.below(tested, k);
    forgetAfter(k * S.size);
    indexChanged = true;
    changed = true;
  }
  async function rewind() {
    demand3(await rpc("getblockhash", [d.anchor.height]) === d.anchor.hash, "birth reorganized");
    const sb = S.sealedPoint?.block;
    if (!S.chunkCount || sb && sb.height <= height && await rpc("getblockhash", [sb.height]) === sb.hash) {
      const tail = await S.loadTail(), known = [];
      tail.forEach((r, i) => {
        if (r.block && r.height <= height) known.push(i);
      });
      let lo2 = 0, hi2 = known.length;
      while (lo2 < hi2) {
        const mid = lo2 + hi2 >>> 1, r = tail[known[mid]];
        if (await rpc("getblockhash", [r.height]) === r.block) lo2 = mid + 1;
        else hi2 = mid;
      }
      let keep = 0;
      if (lo2) {
        const last = tail[known[lo2 - 1]];
        keep = known[lo2 - 1] + 1;
        while (keep < tail.length && tail[keep].height === last.height) tail[keep++].block = last.block;
      }
      progress({ phase: "reorganized", kept: S.sealedSequence + keep, dropped: tail.length - keep });
      await cutTail(keep);
      return;
    }
    const chunks = await S.loadIndex();
    let lo = 0, hi = chunks.length;
    while (lo < hi) {
      const mid = lo + hi >>> 1, c = chunks[mid];
      if (c.last_height <= height && await rpc("getblockhash", [c.last_height]) === c.last_block) lo = mid + 1;
      else hi = mid;
    }
    progress({ phase: "reorganized", kept: lo * S.size, dropped: S.sequence - lo * S.size });
    await cutChunks(lo);
  }
  if (head) {
    const b = S.pointBlock ?? S.sealedPoint?.block;
    if (b && (b.height > height || await rpc("getblockhash", [b.height]) !== b.hash)) await rewind();
    else if (b) remember(b.height, b.hash);
  }
  const cursorHere = () => ({
    version: 1,
    pool_id: poolId,
    position: { txid: S.point.split(":")[0], vout: Number(S.point.split(":")[1]) },
    sequence: S.sequence,
    anchor: { ...S.pointBlock },
    snapshot: { height, hash: tip },
    complete: false
  });
  const pageOf = (page, limit) => page && page.pool_id === poolId && page.genesis === d.genesis && page.commitment === d.commitment && page.snapshot?.height === height && page.snapshot?.hash === tip && typeof page.has_more === "boolean" && Array.isArray(page.updates) && page.updates.length <= limit;
  async function confirmLive(coin) {
    demand3(Number.isSafeInteger(coin.confirmations) && coin.confirmations >= 1 && coin.scriptPubKey?.hex === S.bound.stateScript, "indexed live state mismatch");
    const r = S.bound.reserve;
    if (r) {
      const [id, index] = r.point.split(":"), reserve = await rpc("gettxout", [id, Number(index), false]);
      demand3(reserve && reserve.confirmations >= 1 && reserve.scriptPubKey?.hex === r.script, "indexed live reserve mismatch");
    }
  }
  async function confirmEnd(page) {
    demand3(page.history_complete === true && page.continuation === "matching_state" && page.current_state?.txid + ":" + page.current_state?.vout === S.point && page.current_state.script === S.bound.stateScript, "pool history end");
    const [txid, index] = S.point.split(":"), coin = await rpc("gettxout", [txid, Number(index), false]);
    if (coin) await confirmLive(coin);
    else {
      const spent = await rpc("getspentinfo", [{ txid, index: Number(index) }]);
      demand3(Number.isSafeInteger(spent?.height) && spent.height > height, "pool history omitted a confirmed state spend");
    }
  }
  async function lastTransition() {
    if (lastRow) return lastRow;
    return S.transition(S.sequence);
  }
  async function settle() {
    const txid = S.point.split(":")[0], last = await lastTransition();
    const hexRaw = await rpc("getrawtransaction", [txid, false]), raw = readC7RawTransaction(hexRaw);
    demand3(raw.txid === txid && raw.version === 3 && raw.locktime === 0 && raw.refs.length === 0 && raw.inputs.every((i) => i.sequence === 4294967295), "transaction binding/fixed fields");
    const parsed = statement(raw, d), after = c7OpeningCounts(parsed.next), out = raw.outputs[0]?.script;
    demand3(out?.slice(0, -66) === d.anchor.script.slice(0, -66) && out.slice(-66, -2) === hex8(poseidonBytes(unhex6(parsed.next))), "state chain binding");
    demand3(parsed.form === last.form && parsed.rootIndex === last.rootIndex && parsed.nfs.map(hex8).join() === last.nfs.map(hex8).join() && parsed.cms.map(hex8).join() === last.cms.map(hex8).join() && (!last.noteRoot || same4(last.noteRoot, after.notesRoot)) && (last !== lastRow || !lastRecords || parsed.records.every((r, i) => same4(c7CompactRecord(r), lastRecords[i]))), "pool row disagrees with its transaction");
    demand3(after.notes === S.notes.count && same4(after.notesRoot, S.notes.root) && after.nfs === S.nfs && after.seen === S.seen && after.history === S.history.count && same4(after.historyRoot, S.history.root) && after.mode === S.mode, "public tree counters/root");
    S.bound = { opening: parsed.next, stateScript: out, reserve: after.mode ? { atomic: raw.outputs[1].valueAtomic, script: raw.outputs[1].script, point: txid + ":1" } : null };
    unsettled = 0;
    needsBinding = false;
  }
  async function listChunks() {
    let list;
    try {
      list = await rpc("getprivacypoolchunks", [pool, S.sealedSequence]);
    } catch {
      check();
      return null;
    }
    if (list?.format !== C7_COMPACT_FORMAT) return null;
    const size = list.rows_per_chunk;
    if (list.snapshot?.height !== height || list.snapshot?.hash !== tip) throw moved();
    demand3(list.pool_id === poolId && Number.isSafeInteger(size) && size >= 1 && size <= 65536 && Number.isSafeInteger(list.sealed) && list.sealed >= 0 && Number.isSafeInteger(list.first) && list.first >= 0 && Array.isArray(list.chunks) && list.chunks.length === Math.max(0, list.sealed - list.first) && Number.isSafeInteger(list.confirmations) && list.confirmations >= 1, "pool chunks list");
    const descriptors = list.chunks.map((c, i) => c7CheckDescriptor(c, list.first + i));
    for (let i = 0; i < descriptors.length; i++) {
      const c = descriptors[i];
      demand3(c.last_height <= height - list.confirmations + 1 && (i === 0 || c.first_height >= descriptors[i - 1].last_height), "pool chunks heights");
    }
    return { size, sealed: list.sealed, first: list.first, descriptors, tail: list.tail_cursor ?? null };
  }
  async function fetchPart(index, name, part) {
    let bytes6 = fetched.get(name) ?? null;
    if (bytes6) return bytes6;
    if (chunkSource) {
      try {
        bytes6 = await chunkSource({ index, hash: name, poolId, part });
      } catch {
        bytes6 = null;
      }
      check();
      if (!(bytes6 instanceof Uint8Array) || c7Sha256Hex(bytes6) !== name) bytes6 = null;
    }
    if (!bytes6) {
      let reply;
      try {
        reply = await rpc("getprivacypoolchunk", [pool, index, part]);
      } catch {
        check();
        return null;
      }
      demand3(reply && reply.index === index && reply.part === part && reply.hash === name && typeof reply.data === "string" && reply.data.length <= 2 * MAX_C7_POOL_CHUNK_BYTES, "pool chunk");
      bytes6 = unhex6(reply.data);
      demand3(c7Sha256Hex(bytes6) === name, "pool chunk hash");
    }
    return bytes6;
  }
  const sealedRoots = () => S.tailCount ? {
    notes: new C7AppendTree(S.sealedFrontiers.notes, new C7Values(), Math.floor(S.sealedFrontiers.notes.count / SUB2)).root,
    history: new C7AppendTree(S.sealedFrontiers.history, new C7Values(), Math.floor(S.sealedFrontiers.history.count / SUB2)).root
  } : { notes: S.notes.root, history: S.history.root };
  async function incorporate(desc, bytes6) {
    const k = desc.index, size = S.size, part = new C7StatePart(bytes6), previous = k ? (await S.loadIndex())[k - 1].state : ZERO_HASH;
    demand3(part.poolId === poolId && part.index === k && part.columns.count === size && (k > 0 || part.previous === previous), "pool chunk header");
    agree(part.previous === previous, "pool chunk header");
    const o2 = c7OpeningCounts(part.opening), sc = S.sealedCounts, roots = sealedRoots();
    agree(o2.notes === sc.notes && o2.nfs === sc.nfs && o2.seen === sc.seen && o2.history === sc.history && o2.mode === sc.mode && same4(o2.notesRoot, roots.notes) && same4(o2.historyRoot, roots.history), "pool chunk opening");
    const have = Math.min(S.tailCount, size), columns = part.columns;
    if (have) {
      const tail = await S.loadTail();
      for (let i = 0; i < have; i++) {
        const a = tail[i], b = columns.row(i);
        agree(a.form === b.form && a.rootIndex === b.rootIndex && a.nfs.map(hex8).join() === b.nfs.map(hex8).join() && a.cms.map(hex8).join() === b.cms.map(hex8).join() && (!b.noteRoot || same4(a.noteRoot, b.noteRoot)), "pool chunk disagrees with the rows read before");
      }
    }
    for (let i = have; i < size; i++) applyPartRow(columns, i, k * size + i + 1);
    const start = { sequence: k * size, notes: sc.notes, nfs: sc.nfs, seen: sc.seen, history: sc.history, mode: sc.mode };
    const end = { notes: sc.notes + columns.cmCount, nfs: sc.nfs + columns.nfCount, seen: sc.seen + columns.cmCount, history: sc.history + columns.rootCount, mode: Number(columns.forms[size - 1] !== 7) };
    if (have === size) {
      const notes2 = new C7AppendTree(S.sealedFrontiers.notes, new C7Values(), Math.floor(S.sealedFrontiers.notes.count / SUB2));
      const history = new C7AppendTree(S.sealedFrontiers.history, new C7Values(), Math.floor(S.sealedFrontiers.history.count / SUB2));
      for (let c = 0; c < columns.cmCount; c++) notes2.append(columns.cms.subarray(32 * c, 32 * c + 32));
      for (let r = 0; r < columns.rootCount; r++) history.append(columns.roots.subarray(32 * r, 32 * r + 32));
      S.sealedFrontiers = { notes: notes2.frontier, history: history.frontier };
      const tail = S.tail, last = tail[size - 1];
      S.sealedPoint = { point: last.txid + ":0", block: { height: last.height, hash: last.block ?? desc.last_block } };
      for (const piece of S.pieces) garbage.push(piece.name);
      S.pieces = [];
      S.tailRows = [];
      S.fresh = tail.slice(size);
      tested = ranges.add(tested, k);
    } else {
      S.sealedFrontiers = { notes: S.notes.frontier, history: S.history.frontier };
      for (const piece of S.pieces) garbage.push(piece.name);
      S.pieces = [];
      S.tailRows = [];
      S.fresh = [];
      S.sealedPoint = { point: null, block: { height: desc.last_height, hash: desc.last_block } };
      S.point = null;
      S.pointBlock = S.sealedPoint.block;
      lastRow = null;
      lastRecords = null;
      needsBinding = true;
      S.publications = [];
    }
    S.sealedCounts = end;
    S.sealAt = null;
    (await S.loadIndex()).push({ ...desc, start });
    S.chunkCount++;
    S.parts.set(k, part);
    await S.keepPart(desc.state, bytes6);
    indexChanged = true;
    changed = true;
  }
  let listed = null;
  async function takeChunks(list) {
    if (S.chunkCount && S.size !== list.size) await cutChunks(0);
    if (list.sealed < S.chunkCount) await cutChunks(list.sealed);
    if (!S.chunkCount) S.size = list.size;
    const fresh = list.descriptors.filter((c) => c.index >= S.chunkCount), total = list.sealed;
    let lastPublish = Date.now(), taken = null;
    for (const desc of fresh) {
      check();
      demand3(desc.index === S.chunkCount, "pool chunks order");
      const bytes6 = await S.readPart(desc.state) ?? await fetchPart(desc.index, desc.state, "state");
      if (!bytes6) break;
      try {
        await incorporate(desc, bytes6);
      } catch (e) {
        if (e.code === "C7_KEPT_MISMATCH") await drop(e);
        throw e;
      }
      taken = desc;
      progress({ phase: "state", chunk: desc.index + 1, chunks: total, height: desc.last_height, target: height });
      if (!S.tailCount && Date.now() - lastPublish > 5e3 && checkpointStore) {
        await publish({ partial: true });
        lastPublish = Date.now();
      }
    }
    if (taken) remember(taken.last_height, taken.last_block);
    if (S.point === null && S.chunkCount) {
      const last = (await S.loadIndex())[S.chunkCount - 1];
      if (S.chunkCount === list.sealed) {
        const t = list.tail;
        demand3(t && t.sequence === S.sealedSequence && /^[0-9a-f]{64}$/.test(t.position?.txid) && t.position.vout === 0 && t.anchor?.height === last.last_height && t.anchor.hash === last.last_block, "pool chunks cursor");
        S.point = t.position.txid + ":0";
      } else if (last.records) {
        const bytes6 = await fetchPart(last.index, last.records, "records");
        if (bytes6) {
          const rp = decodeC7RecordsPart(bytes6);
          demand3(rp.poolId === poolId && rp.index === last.index && rp.state === last.state && rp.count === S.size && rp.heights[rp.count - 1] === last.last_height, "pool chunk records header");
          S.point = rp.txids[rp.count - 1] + ":0";
          fetched.set(last.records, bytes6);
        }
      }
      if (S.point !== null) {
        S.pointBlock = { height: last.last_height, hash: last.last_block };
        S.sealedPoint = { ...S.sealedPoint, point: S.point };
      }
    }
    listed = list;
  }
  async function* compactRows() {
    let cursor = cursorHere(), served = false, last = S.pointBlock.height;
    for (; ; ) {
      check();
      let page;
      try {
        page = await rpc("getprivacypoolupdates", [pool, cursor, rowsPageLimit, { format: "compact" }]);
      } catch {
        check();
        if (unsettled || needsBinding) await settle();
        return false;
      }
      const format = page?.format;
      if (!served && format !== C7_COMPACT_FORMAT && format !== C7_COMPACT_FORMAT_V1) {
        if (unsettled || needsBinding) await settle();
        return false;
      }
      served = true;
      demand3(pageOf(page, rowsPageLimit) && (format === C7_COMPACT_FORMAT || format === C7_COMPACT_FORMAT_V1), "pool rows page");
      for (const u of page.updates) {
        check();
        demand3(u && u.sequence === S.sequence + 1 && isHash2(u.txid) && Number.isSafeInteger(u.height) && u.height >= last && u.height <= height && typeof u.row === "string" && u.row.length <= 2 * C7_MAX_ROW_BYTES && (u.blockhash === void 0 || isHash2(u.blockhash)), "pool rows update");
        last = u.height;
        const row = decodeC7CompactRow(unhex6(u.row), format);
        yield { row: { ...row, height: u.height, txid: u.txid, block: u.blockhash ?? null } };
      }
      const next = page.next_cursor;
      if (page.updates.length) {
        demand3(next && next.sequence === S.sequence && next.position?.txid + ":" + next.position?.vout === S.point && next.anchor?.height === last && isHash2(next.anchor.hash), "pool rows cursor");
        if (lastRow.block) demand3(lastRow.block === next.anchor.hash, "pool rows block");
        lastRow.block = next.anchor.hash;
        S.pointBlock = { height: last, hash: next.anchor.hash };
        remember(last, next.anchor.hash);
        progress({ phase: "rows", height: last, target: height, strategy: "pool-rows" });
      }
      if (page.has_more) {
        demand3(page.updates.length > 0, "pool rows progress");
        cursor = next;
        continue;
      }
      if (unsettled || needsBinding) await settle();
      await confirmEnd(page);
      return true;
    }
  }
  async function* historyPages() {
    let cursor = cursorHere(), options = [{ witness: false }], served = false;
    for (; ; ) {
      check();
      let page;
      try {
        page = await rpc("getprivacypoolupdates", [pool, cursor, historyPageLimit, ...options]);
      } catch {
        check();
        if (!served && options.length) {
          options = [];
          continue;
        }
        return false;
      }
      served = true;
      demand3(pageOf(page, historyPageLimit), "pool history page");
      for (const u of page.updates) {
        check();
        demand3(u && u.sequence === S.sequence + 1 && u.input_index === 0 && u.spent?.txid + ":" + u.spent?.vout === S.point && u.state?.txid === u.txid && u.state?.vout === 0 && isHash2(u.txid) && isHash2(u.blockhash) && Number.isSafeInteger(u.height) && u.height >= S.pointBlock.height && u.height <= height && typeof u.raw === "string", "pool history update");
        progress({ phase: "rows", height: u.height, target: height, strategy: "pool-history" });
        yield { tx: { txid: u.txid, vin: [{ txid: u.spent.txid, vout: u.spent.vout }] }, h: u.height, rawHex: u.raw, blockHash: u.blockhash };
      }
      if (page.has_more) {
        demand3(page.updates.length > 0 && page.next_cursor, "pool history progress");
        cursor = page.next_cursor;
        continue;
      }
      if (needsBinding) await settle();
      await confirmEnd(page);
      return true;
    }
  }
  async function* blockReplay() {
    const start = S.pointBlock.height;
    let previous = start > d.anchor.height ? await rpc("getblockhash", [start - 1]) : null;
    for (let h = start; h <= height; h++) {
      check();
      const hash3 = await rpc("getblockhash", [h]), block2 = await rpc("getblock", [hash3, 2]);
      demand3(block2.hash === hash3 && block2.height === h && (previous === null || block2.previousblockhash === previous) && Array.isArray(block2.tx), "active-chain continuity");
      for (const tx of block2.tx) if (tx.vin?.some((i) => i.txid + ":" + i.vout === S.point)) yield { tx, h, blockHash: hash3 };
      previous = hash3;
      progress({ phase: "rows", height: h, target: height, strategy: "blocks" });
    }
    if (needsBinding) await settle();
    const [txid, index] = S.point.split(":"), coin = await rpc("gettxout", [txid, Number(index), false]);
    demand3(coin, "block replay ended at a spent state");
    await confirmLive(coin);
    return true;
  }
  async function* spentWalk() {
    const blocks = /* @__PURE__ */ new Map();
    let last = S.pointBlock.height;
    for (; ; ) {
      check();
      const [txid, index] = S.point.split(":");
      let spent = null, failed = false;
      try {
        spent = await rpc("getspentinfo", [{ txid, index: Number(index) }]);
      } catch {
        check();
        failed = true;
      }
      if (failed || spent === null || spent?.height === -1) {
        let coin;
        try {
          coin = await rpc("gettxout", [txid, Number(index), false]);
        } catch {
          check();
          throw Object.assign(Error("C7 scan: spent index unavailable; use block replay"), { code: "C7_INDEX_UNAVAILABLE" });
        }
        if (coin) {
          if (needsBinding) await settle();
          await confirmLive(coin);
          return true;
        }
        throw Object.assign(Error("C7 scan: spent index unavailable for consumed state; use block replay"), { code: "C7_INDEX_UNAVAILABLE" });
      }
      demand3(spent && Number.isSafeInteger(spent.height) && spent.height >= last && spent.index === 0 && isHash2(spent.txid), "invalid spent index entry");
      if (spent.height > height) {
        demand3(spent.height <= await rpc("getblockcount"), "spent index height exceeds active tip");
        if (needsBinding) await settle();
        return true;
      }
      const h = spent.height, hash3 = await rpc("getblockhash", [h]);
      let block2 = blocks.get(hash3);
      if (!block2) {
        block2 = await rpc("getblock", [hash3, 2]);
        blocks.set(hash3, block2);
      }
      demand3(block2.hash === hash3 && block2.height === h && Array.isArray(block2.tx), "indexed block mismatch");
      const tx = block2.tx.find((t) => t.txid === spent.txid);
      demand3(tx && tx.vin?.[0]?.txid + ":" + tx.vin?.[0]?.vout === S.point, "spent index disagrees with confirmed transaction");
      progress({ phase: "rows", height: h, target: height, strategy: "spent-index" });
      yield { tx, h, blockHash: hash3 };
      last = h;
    }
  }
  async function consume(source) {
    for (; ; ) {
      const { value: step, done } = await source.next();
      if (done) return step;
      check();
      if (step.row) {
        applyRow(step.row);
        unsettled++;
        continue;
      }
      if (unsettled || needsBinding) await settle();
      const { tx, h, rawHex, blockHash } = step;
      demand3(tx.vin[0].txid + ":" + tx.vin[0].vout === S.point, "state must be input zero");
      const hexRaw = rawHex ?? await rpc("getrawtransaction", [tx.txid, false]), raw = readC7RawTransaction(hexRaw);
      demand3(raw.txid === tx.txid && raw.inputs[0].txid + ":" + raw.inputs[0].vout === S.point && raw.version === 3 && raw.locktime === 0 && raw.refs.length === 0 && raw.inputs.every((i) => i.sequence === 4294967295), "transaction binding/fixed fields");
      const parsed = statement(raw, d), out = raw.outputs[0]?.script;
      demand3(parsed.old === S.bound.opening && out?.slice(0, -66) === d.anchor.script.slice(0, -66) && out.slice(-66, -2) === hex8(poseidonBytes(unhex6(parsed.next))), "state chain binding");
      if (parsed.rootIndex !== null) {
        demand3(parsed.rootIndex < S.history.count, "historical root binding");
        demand3(same4(parsed.root, await S.leaves("history", parsed.rootIndex, parsed.rootIndex + 1)), "historical root binding");
      }
      const after = c7OpeningCounts(parsed.next);
      applyRow({ form: parsed.form, rootIndex: parsed.rootIndex, nfs: parsed.nfs, cms: parsed.cms, noteRoot: null, records: parsed.records, height: h, block: blockHash, txid: tx.txid });
      demand3(after.notes === S.notes.count && same4(after.notesRoot, S.notes.root) && after.nfs === S.nfs && after.seen === S.seen && after.history === S.history.count && same4(after.historyRoot, S.history.root) && after.mode === S.mode, "public tree counters/root");
      S.bound = { opening: parsed.next, stateScript: out, reserve: after.mode ? { atomic: raw.outputs[1].valueAtomic, script: raw.outputs[1].script, point: tx.txid + ":1" } : null };
      S.point = tx.txid + ":0";
      S.pointBlock = { height: h, hash: blockHash };
    }
  }
  async function sealTail() {
    const size = S.size ?? sealRows;
    if (S.sealAt !== null && height < S.sealAt) return;
    while (S.tailCount >= size) {
      const tail = await S.loadTail(), rows2 = tail.slice(0, size), last = rows2.at(-1);
      if (height - last.height + 1 < sealConfirmations) {
        if (S.sealAt !== last.height + sealConfirmations - 1) {
          S.sealAt = last.height + sealConfirmations - 1;
          changed = true;
        }
        break;
      }
      check();
      const first = rows2[0], raw = readC7RawTransaction(await rpc("getrawtransaction", [first.txid, false])), parsed = statement(raw, d);
      demand3(raw.txid === first.txid && parsed.form === first.form && parsed.nfs.map(hex8).join() === first.nfs.map(hex8).join() && parsed.cms.map(hex8).join() === first.cms.map(hex8).join(), "pool row disagrees with its transaction");
      const columns = new C7RowColumns(rows2.length), nfs = [], cms = [], roots = [];
      rows2.forEach((r, i) => {
        columns.forms[i] = C7_POOL_FORMS.indexOf(r.form);
        columns.rootIndexes[i] = r.rootIndex ?? 4294967295;
        nfs.push(...r.nfs);
        cms.push(...r.cms);
        if (r.noteRoot) roots.push(r.noteRoot);
        columns.nfEnd[i] = nfs.length;
        columns.cmEnd[i] = cms.length;
        columns.rootEnd[i] = roots.length;
      });
      columns.nfs = concat8(...nfs);
      columns.cms = concat8(...cms);
      columns.roots = concat8(...roots);
      const k = S.chunkCount, previous = k ? (await S.loadIndex())[k - 1].state : ZERO_HASH;
      const bytes6 = encodeC7StatePart({ poolId, index: k, previous, opening: unhex6(parsed.old), columns });
      const blockHash = last.block ?? await rpc("getblockhash", [last.height]);
      const desc = { index: k, state: c7Sha256Hex(bytes6), records: null, first_height: first.height, last_height: last.height, last_block: blockHash };
      S.size = size;
      await incorporate(desc, bytes6);
      progress({ phase: "sealed", chunk: k + 1 });
    }
  }
  const rowsFirst = strategy === "pool-chunks" || strategy === "pool-rows", pages = rowsFirst || strategy === "pool-history";
  if (strategy === "pool-chunks") {
    const list = await listChunks();
    if (list) await takeChunks(list);
    else if (!fallback) throw Object.assign(Error("C7 scan: pool chunks unavailable; read the pool rows"), { code: "C7_CHUNKS_UNAVAILABLE" });
  }
  if (S.point === null) await cutChunks(0);
  let finished = false;
  if (rowsFirst) {
    finished = await consume(compactRows());
    if (!finished && !fallback) throw Object.assign(Error("C7 scan: pool rows unavailable; read the pool history"), { code: "C7_ROWS_UNAVAILABLE" });
  }
  if (!finished && pages) {
    finished = await consume(historyPages());
    if (!finished && !fallback) throw Object.assign(Error("C7 scan: pool history unavailable; use the spent index"), { code: "C7_HISTORY_UNAVAILABLE" });
  }
  if (!finished && strategy === "blocks") finished = await consume(blockReplay());
  if (!finished) finished = await consume(spentWalk());
  demand3(finished && S.bound && !unsettled && !needsBinding, "pool state not bound");
  remember(S.pointBlock.height, S.pointBlock.hash);
  if (!listed) await sealTail();
  async function drop(e) {
    check();
    await cutChunks(0);
    await publish();
    throw Object.assign(Error(e.message + (head ? "; the kept pool state was dropped and is read again" : "; the pool state read was dropped")), { code: "C7_STATE_DROPPED", retry: !!head });
  }
  async function publish({ partial = false } = {}) {
    const pages2 = [];
    if (S.fresh.length && !partial) {
      const merge = S.pieces.length + 1 > MAX_PIECES, rows2 = merge ? await S.loadTail() : S.fresh, first = merge ? S.sealedSequence : S.sequence - S.fresh.length;
      const end = { notes: S.notes.frontier, history: S.history.frontier, nfs: S.nfs, seen: S.seen, mode: S.mode };
      const bytes6 = encodeC7TailPiece({ poolId, first, rows: rows2, end }), name = c7Sha256Hex(bytes6);
      pages2.push([name, bytes6]);
      if (merge) {
        for (const p of S.pieces) garbage.push(p.name);
        S.pieces = [];
        S.tailRows = rows2;
      } else if (S.tailRows) S.tailRows = [...S.tailRows, ...S.fresh];
      S.pieces.push({ name, first, count: rows2.length, end });
      S.fresh = [];
    }
    if (indexChanged) {
      const chunks = await S.loadIndex(), old = S.indexName;
      if (chunks.length) {
        const bytes6 = encodeC7ChunkIndex({ poolId, size: S.size, chunks }), name = c7Sha256Hex(bytes6);
        pages2.push([name, bytes6]);
        S.indexName = name;
      } else S.indexName = null;
      if (old && old !== S.indexName) garbage.push(old);
    }
    const capsCounts = { notes: Math.floor(S.notes.count / SUB2), history: Math.floor(S.history.count / SUB2) };
    if (capsCounts.notes !== S.capsCounts.notes || capsCounts.history !== S.capsCounts.history || !S.capsName && (capsCounts.notes || capsCounts.history)) {
      await S.loadCaps();
      const old = S.capsName, bytes6 = encodeC7Caps({ notes: S.notes.subtreeRoots.used, history: S.history.subtreeRoots.used }), name = c7Sha256Hex(bytes6);
      pages2.push([name, bytes6]);
      S.capsName = name;
      S.capsCounts = capsCounts;
      if (old && old !== name) garbage.push(old);
    }
    const levels = partial ? null : S.levelPages();
    if (levels) {
      pages2.push(...levels.pages);
      garbage.push(...levels.dropped);
    }
    garbage.push(...S.dropped.splice(0));
    for (const [name, bytes6] of pages2) await store.writePage(name, bytes6);
    const referenced = /* @__PURE__ */ new Set([S.indexName, S.capsName, ...S.pieces.map((p) => p.name), ...S.levels.flatMap((s) => [...s.nfs, ...s.seen])]);
    const unreferenced = [...new Set(garbage)].filter((n) => !referenced.has(n));
    const head2 = {
      version: 1,
      pool: poolId,
      size: S.size,
      index: S.indexName,
      caps: S.capsName,
      capsCounts: S.capsCounts,
      sealed: { chunks: S.chunkCount, counts: S.sealedCounts, notes: frontierOut(S.sealedFrontiers.notes), history: frontierOut(S.sealedFrontiers.history), point: S.sealedPoint },
      pieces: S.pieces.map((p) => ({ name: p.name, count: p.count })),
      end: partial ? { counts: S.sealedCounts, notes: frontierOut(S.sealedFrontiers.notes), history: frontierOut(S.sealedFrontiers.history), point: S.sealedPoint?.point ?? null, block: S.sealedPoint?.block ?? null, publications: [], sealAt: null } : {
        counts: S.counts,
        notes: frontierOut(S.notes.frontier),
        history: frontierOut(S.history.frontier),
        point: S.point,
        block: S.pointBlock,
        publications: S.publications.map((p) => ({ ...p, root: hex8(p.root) })),
        sealAt: S.sealAt
      },
      bound: partial ? null : S.bound,
      detection: { chunks: tested, status: detectionStatus },
      notes: [...own2.values()].sort((a, b) => a.position - b.position).map(noteOut),
      levels: S.levels,
      garbage: unreferenced
    };
    if (!await store.publish(head2)) throw Object.assign(Error("C7 scan: the pool state changed in another tab; retry"), { code: "C7_HEAD_RACE" });
    S.cipher = store.cipher;
    indexChanged = false;
    changed = false;
    if (levels) S.levelsPending = false;
    if (unreferenced.length && await store.removePages(unreferenced)) garbage = [];
    else garbage = unreferenced.slice(-MAX_GARBAGE);
  }
  if (changed || indexChanged || garbage.length || S.levelsPending || S.dropped.length) await publish();
  if (!head && checkpointStore) await store.removeLegacy();
  const eligible = (() => {
    for (let i = S.publications.length - 1; i >= 0; i--) if (height - S.publications[i].height + 1 >= 2) return S.publications[i];
    const sc = S.sealedCounts;
    return sc.history ? { notes: sc.notes, history: sc.history - 1, root: sealedRoots().notes, height: S.sealedPoint?.block?.height ?? null } : null;
  })();
  const reservedCms = /* @__PURE__ */ new Set(), reservedNfs = /* @__PURE__ */ new Set();
  demand3(Array.isArray(reserved), "reservations");
  for (const row of reserved) {
    demand3(isHash2(row.cm) && isHash2(row.nf), "reservation identifiers");
    reservedCms.add(row.cm);
    reservedNfs.add(row.nf);
  }
  if (typeof identity.scanRecords === "function") identity.scanRecords([], [...own2.values()].map((n) => n.address));
  const started = Date.now();
  async function detectChunks() {
    if (!S.chunkCount) return true;
    const chunks = await S.loadIndex();
    let lastPublish = Date.now(), complete = true;
    for (let k = chunks.length - 1; k >= 0; k--) {
      const c = chunks[k];
      if (ranges.has(tested, k) || birthHeight !== null && c.last_height < birthHeight) continue;
      if (Date.now() - started >= detectionBudgetMs) return false;
      check();
      demand3(c.records, "chunk without records part");
      const bytes6 = await fetchPart(k, c.records, "records");
      if (!bytes6) {
        complete = false;
        continue;
      }
      fetched.delete(c.records);
      const rp = decodeC7RecordsPart(bytes6), part = await S.part(k), columns = part.columns;
      demand3(rp.poolId === poolId && rp.index === k && rp.state === c.state && rp.count === columns.count, "pool chunk records header");
      const entries = [], places = [];
      for (let i = 0; i < rp.count; i++) {
        const [c0, c1] = columns.cmsOf(i), r0 = i ? rp.recordEnd[i - 1] : 0;
        demand3(rp.recordEnd[i] - r0 === c1 - c0 && rp.heights[i] >= c.first_height && rp.heights[i] <= c.last_height, "pool chunk records row");
        for (let j = 0; j < c1 - c0; j++) {
          entries.push({ record: rp.records.subarray(148 * (r0 + j), 148 * (r0 + j + 1)), cm: columns.cms.subarray(32 * (c0 + j), 32 * (c0 + j + 1)) });
          places.push({ position: c.start.notes + c0 + j, sequence: k * S.size + i + 1, height: rp.heights[i], txid: rp.txids[i] });
        }
      }
      let matching = null;
      if (viewTags && entries.length) {
        try {
          matching = await viewTags.matches(rp.records, entries.length);
        } catch {
          check();
          matching = null;
        }
      }
      const candidates = matching ? matching.map((i) => entries[i]) : entries;
      const found = typeof identity.scanRecords === "function" ? identity.scanRecords(candidates, [...own2.values()].map((n) => n.address)) : candidates.flatMap((e, position) => {
        const owned = identity.openRecord(e.record, e.cm);
        return owned ? [{ position, owned, address: owned.address }] : [];
      });
      for (const f of found) {
        const p = places[matching ? matching[f.position] : f.position];
        if (own2.has(p.position)) continue;
        const note = { ...p, block: null, cm: f.owned.cm.slice(), note: f.owned.note.slice(), nf: f.owned.nf.slice(), amountAtomic: String(f.owned.amountAtomic), address: f.address ?? f.owned.address, spent: null };
        const spend = await S.find("nfs", note.nf, { from: note.sequence });
        if (spend) note.spent = { sequence: spend.sequence, txid: spend.sequence > S.sealedSequence ? (await S.transition(spend.sequence)).txid : null };
        addOwn(note);
        changed = true;
      }
      tested = ranges.add(tested, k);
      changed = true;
      progress({ phase: "detecting", chunk: chunks.length - k, chunks: chunks.length, height: c.first_height });
      if (Date.now() - lastPublish > 5e3) {
        await publish();
        lastPublish = Date.now();
      }
    }
    return complete;
  }
  const unchanged = !!detectionStatus?.complete && detectionStatus.birth === birthHeight && detectionStatus.chunks === S.chunkCount;
  const detectionComplete = unchanged || await detectChunks();
  const status = unchanged ? detectionStatus : { complete: detectionComplete, from: detectedFrom(), birth: birthHeight, chunks: S.chunkCount };
  if (JSON.stringify(status) !== JSON.stringify(detectionStatus)) {
    detectionStatus = status;
    changed = true;
  }
  if (changed) await publish();
  function detectedFrom() {
    let from = S.chunkCount ? S.sealedPoint?.block?.height ?? d.anchor.height : d.anchor.height;
    for (let k = (S.chunks?.length ?? 0) - 1; k >= 0; k--) {
      const c = S.chunks[k];
      if (ranges.has(tested, k)) from = c.first_height;
      else if (birthHeight !== null && c.last_height < birthHeight) return Math.max(birthHeight, d.anchor.height);
      else return from;
    }
    return birthHeight !== null ? Math.max(birthHeight, d.anchor.height) : d.anchor.height;
  }
  const result = {
    profile: C7_PROFILE,
    genesis: d.genesis,
    commitment: d.commitment,
    tip: { height, hash: tip },
    statePoint: S.point,
    opening: S.bound.opening,
    reserveAtomic: S.bound.reserve?.atomic ?? "0",
    reserveScript: S.bound.reserve?.script ?? null,
    reservePoint: S.bound.reserve?.point ?? null,
    root: eligible ? eligible.root.slice() : null,
    sequence: S.sequence,
    status: { detectedFrom: status.from, detectionComplete, spendsVerified: false, readyToPay: false },
    pool: S
  };
  const notes = [...own2.values()].filter((n) => !n.spent).sort((a, b) => a.position - b.position).map((n) => {
    const isReserved = reservedCms.has(hex8(n.cm)) || reservedNfs.has(hex8(n.nf)), mature = !!eligible && n.position < eligible.notes;
    return {
      cm: n.cm.slice(),
      note: n.note.slice(),
      nf: n.nf.slice(),
      amountAtomic: n.amountAtomic,
      index: n.position,
      sequence: n.sequence,
      height: n.height,
      txid: n.txid,
      address: n.address,
      reserved: isReserved,
      spendable: mature && !isReserved,
      root: mature ? eligible.root.slice() : null,
      path: null
    };
  });
  Object.assign(result, {
    notes,
    balanceAtomic: String(notes.reduce((n, row) => n + BigInt(row.amountAtomic), 0n)),
    spendableAtomic: String(notes.filter((row) => row.spendable).reduce((n, row) => n + BigInt(row.amountAtomic), 0n)),
    // The wallet's notes that were spent, and the transition that spent each.
    spent: [...own2.values()].filter((n) => n.spent).sort((a, b) => a.position - b.position).map((n) => ({ cm: hex8(n.cm), nf: hex8(n.nf), amountAtomic: n.amountAtomic, sequence: n.spent.sequence }))
  });
  result.notePath = async (note) => {
    demand3(eligible && note.index < eligible.notes, "note is not mature");
    const { path, root } = await S.notePath(note.index, eligible.notes);
    demand3(same4(root, eligible.root), "note root");
    note.path = path;
    note.root = root;
    return { path, root };
  };
  result.transitionWith = async ({ nfs, cms, from = 0 }) => {
    demand3(Array.isArray(nfs) && Array.isArray(cms) && nfs.length + cms.length > 0 && [...nfs, ...cms].every(isHash2) && Number.isSafeInteger(from) && from >= 0, "transition values");
    let sequence = null;
    if (nfs.length) {
      const n = ownByNf.get(nfs[0]);
      sequence = n ? n.spent?.sequence ?? null : (await S.find("nfs", unhex6(nfs[0]), { from }))?.sequence ?? null;
    } else {
      const n = [...own2.values()].find((x) => hex8(x.cm) === cms[0]);
      sequence = n ? n.sequence : (await S.find("notes", unhex6(cms[0]), { from }))?.sequence ?? null;
    }
    if (!sequence) return null;
    const t = await S.transition(sequence);
    if (t.nfs.map(hex8).join() !== nfs.join() || t.cms.map(hex8).join() !== cms.join()) return null;
    const known = [...own2.values()].find((n) => n.sequence === sequence)?.txid ?? [...own2.values()].find((n) => n.spent?.sequence === sequence)?.spent?.txid ?? null;
    return { sequence, txid: t.txid ?? known };
  };
  result.spentNullifier = async (nf, { from = 0 } = {}) => {
    demand3(isHash2(nf), "nullifier");
    const n = ownByNf.get(nf);
    if (n) return !!n.spent;
    return !!await S.find("nfs", unhex6(nf), { from });
  };
  progress({ phase: "verifying", height, target: height });
  for (const [h, hash3] of anchors) if (await rpc("getblockhash", [h]) !== hash3) throw moved();
  check();
  onState?.(result);
  if (until === "provisional") return result;
  progress({ phase: "spends", height, target: height });
  const rows = await S.loadTail();
  S.settled = S.sealedSequence;
  for (let t = rows.length - 1; t >= 0; t--) if (Number.isSafeInteger(rows[t].height) && height - rows[t].height + 1 >= C7_SETTLED_CONFIRMATIONS) {
    S.settled = rows[t].sequence;
    break;
  }
  const pace = async () => {
    check();
    await new Promise((resolve) => setTimeout(resolve, 0));
  };
  try {
    await S.publicWorld(S.bound.opening, { onProgress: (p) => progress({ ...p, phase: "spends", step: p.phase }), pace });
  } catch (e) {
    check();
    if (/state opening/.test(e?.message)) await drop(Object.assign(Error("C7 scan: the nullifiers of the pool history do not give the spends of its state"), { code: "C7_KEPT_MISMATCH" }));
    throw e;
  }
  check();
  if (S.levelsPending || S.dropped.length) await publish();
  result.status = { ...result.status, spendsVerified: true, readyToPay: true };
  progress({ phase: "complete", height, target: height });
  return result;
}
async function scanC7Pool(options) {
  const strategy = options.strategy ?? "auto";
  demand3(["auto", "blocks", "spent-index", "pool-history", "pool-rows", "pool-chunks"].includes(strategy), "unknown scan strategy");
  const run = async (opts) => {
    let dropped = false, broken = 0;
    for (let attempt = 0; ; attempt++) {
      try {
        return await syncPool(opts);
      } catch (e) {
        const missing = (e.code === "C7_PAGE_MISSING" || e.code === "C7_PART_MISSING") && ++broken <= 2;
        if (missing && broken === 2) opts = { ...opts, ignoreKept: true };
        const again = e.code === "C7_HEAD_RACE" || e.code === "C7_CHAIN_MOVED" || e.code === "C7_STATE_DROPPED" && e.retry && !dropped || missing;
        if (e.code === "C7_STATE_DROPPED") dropped = true;
        if (!again || attempt >= 5 || options.signal?.aborted) throw e;
      }
    }
  };
  if (strategy !== "auto") return run({ ...options, strategy, fallback: false });
  try {
    return await run({ ...options, strategy: "pool-chunks", fallback: true });
  } catch (e) {
    if (e.code !== "C7_INDEX_UNAVAILABLE" || options.signal?.aborted) throw e;
    return run({ ...options, strategy: "blocks", fallback: false });
  }
}

// src/c7-view-tags.js
function serveC7ViewTags(port) {
  const answer = ({ id, key, records, count }) => {
    let reply;
    try {
      reply = { id, places: c7ViewTagMatches(new Uint8Array(key), new Uint8Array(records), count) };
    } catch (e) {
      reply = { id, error: String(e?.message ?? e) };
    }
    port.postMessage(reply);
  };
  if (typeof port.on === "function") port.on("message", answer);
  else port.onmessage = (event) => answer(event.data);
}
function createC7ViewTagPool({ viewKey, workers }) {
  if (!(viewKey instanceof Uint8Array) || viewKey.length !== 32 || !Array.isArray(workers) || workers.length < 1) throw Error("C7 view tags: options");
  const key = viewKey.slice(), pending = /* @__PURE__ */ new Map();
  let next = 0, closed = false, broken = null;
  const settle = (id, data) => {
    const p = pending.get(id);
    if (!p) return;
    pending.delete(id);
    data.error !== void 0 ? p.reject(Error("C7 view tags: " + data.error)) : p.resolve(data.places);
  };
  const failAll = (error) => {
    for (const p of pending.values()) p.reject(error);
    pending.clear();
  };
  const fail4 = (e) => {
    broken ??= Error("C7 view tags: a thread failed: " + (e?.message ?? e));
    failAll(broken);
  };
  for (const worker of workers) {
    const onMessage = (data) => settle(data?.id, data ?? {}), onError = (e) => {
      e?.preventDefault?.();
      fail4(e);
    };
    if (typeof worker.on === "function") {
      worker.on("message", onMessage);
      worker.on("error", onError);
    } else {
      worker.addEventListener("message", (event) => onMessage(event.data));
      worker.addEventListener("error", onError);
    }
  }
  const ask = (worker, records, count) => new Promise((resolve, reject) => {
    const id = ++next;
    pending.set(id, { resolve, reject });
    const copy = records.slice(), k = key.slice();
    worker.postMessage({ id, key: k.buffer, records: copy.buffer, count }, [k.buffer, copy.buffer]);
  });
  return {
    threads: workers.length,
    async matches(records, count) {
      if (closed) throw Error("C7 view tags: closed");
      if (broken) throw broken;
      const size = 148, share = Math.ceil(count / workers.length), parts = [];
      for (let w = 0; w * share < count; w++) {
        const first = w * share, n = Math.min(share, count - first);
        parts.push(ask(workers[w], records.subarray(first * size, (first + n) * size), n).then((places) => places.map((i) => i + first)));
      }
      return (await Promise.all(parts)).flat();
    },
    close() {
      if (closed) return;
      closed = true;
      failAll(Error("C7 view tags: closed"));
      for (const worker of workers) worker.terminate();
      key.fill(0);
    }
  };
}

// src/artifacts.js
var hex9 = (bytes6) => Array.from(bytes6, (b) => b.toString(16).padStart(2, "0")).join("");
var MAX_ARTIFACT_BYTES = 256 * 1048576;
async function loadVerifiedArtifact({
  path,
  artifacts,
  fetchArtifact,
  onProgress,
  maxBytes = MAX_ARTIFACT_BYTES,
  missingMessage = "Pool proving parameters are not available"
}) {
  const meta = artifacts.files[path];
  if (!meta || meta.bytes > maxBytes) throw new Error("Unsupported pool artifact");
  const response = await fetchArtifact(path);
  if (!response?.ok) throw new Error(missingMessage);
  const bytes6 = new Uint8Array(meta.bytes);
  let at = 0;
  if (response.body?.getReader) {
    const reader = response.body.getReader();
    let last = -1;
    for (; ; ) {
      const { value, done } = await reader.read();
      if (done) break;
      if (at + value.length > bytes6.length) throw new Error("Artifact exceeds pinned size");
      bytes6.set(value, at);
      at += value.length;
      const percent = Math.floor(at / bytes6.length * 20) * 5;
      if (percent !== last) {
        last = percent;
        onProgress?.(percent);
      }
    }
  } else {
    const whole = new Uint8Array(await response.arrayBuffer());
    if (whole.length > bytes6.length) throw new Error("Artifact exceeds pinned size");
    bytes6.set(whole);
    at = whole.length;
    onProgress?.(100);
  }
  if (at !== bytes6.length || hex9(sha2562(bytes6)) !== meta.sha256) throw new Error("Pool artifact integrity mismatch");
  return bytes6;
}

// src/c7-worker.js
var hex10 = (b) => Array.from(b, (v) => v.toString(16).padStart(2, "0")).join("");
function unhex7(value, length) {
  if (typeof value !== "string" || !/^(?:[0-9a-f]{2})+$/.test(value) || length !== void 0 && value.length !== length * 2) throw Error("C7 worker: canonical hex required");
  return Uint8Array.from(value.match(/../g), (v) => parseInt(v, 16));
}
var READ_RPC = /* @__PURE__ */ new Set(["getblockchaininfo", "getblockhash", "getblockcount", "getbestblockhash", "getblock", "getrawtransaction", "gettxout", "getspentinfo", "getprivacypoolupdates", "getprivacypoolchunks", "getprivacypoolchunk"]);
var PAYING = Object.freeze({ detectionBudgetMs: 0 });
var money3 = (value) => {
  if (typeof value !== "string" || !/^(0|[1-9][0-9]*)$/.test(value)) throw Error("C7 worker: exact atomic amount required");
  return BigInt(value);
};
function startC7PoolWorker({
  scope = globalThis,
  snarkjs,
  manifest,
  deployment,
  domain,
  assetId,
  network = "testnet",
  expectedGenesis,
  expectedCommitment,
  artifacts,
  fetchArtifact,
  artifactBaseUrl,
  fetchChunk,
  chunkBaseUrl,
  reservations,
  maxArtifactBytes = MAX_ARTIFACT_BYTES,
  singleThread = true,
  buildTransactions = false,
  durableJournal = false,
  viewTagThreads = 0,
  spawnViewTagWorker
} = {}) {
  if (!Number.isSafeInteger(viewTagThreads) || viewTagThreads < 0 || viewTagThreads > 64 || viewTagThreads > 1 && typeof spawnViewTagWorker !== "function") throw Error("C7 worker: view tag threads");
  const pinned = validateC7Deployment(structuredClone(deployment));
  manifest = structuredClone(manifest);
  artifacts = structuredClone(artifacts);
  if (hex10(unhex7(pinned.genesis, 32).reverse()) !== expectedGenesis || pinned.commitment !== expectedCommitment || manifest?.network !== expectedGenesis || manifest?.commitment !== expectedCommitment || manifest?.profile !== C7_PROFILE) throw Error("C7 worker: pinned instance mismatch");
  if (hex10(c7PoolDomain({ genesis: pinned.genesis, emission: pinned.emission, identity: manifest.identity })) !== domain || hex10(c7XnaAssetId()) !== assetId) throw Error("C7 worker: domain or asset does not derive from the pinned birth");
  const kind = "xna", generation = "C7";
  unhex7(domain, 32);
  unhex7(assetId, 32);
  if (network !== "testnet" && network !== "regtest") throw Error("C7 worker: TEST networks only");
  if (!Array.isArray(reservations)) throw Error("C7 worker: durable journal reservations required");
  reservations = structuredClone(reservations);
  for (const r of reservations) {
    unhex7(r.cm, 32);
    unhex7(r.nf, 32);
  }
  if (!artifacts?.files || !artifacts?.forms || !fetchArtifact && !artifactBaseUrl) throw Error("C7 worker: pinned artifacts required");
  if (!Number.isSafeInteger(maxArtifactBytes) || maxArtifactBytes <= 0 || maxArtifactBytes > 256 * 1048576) throw Error("C7 worker: artifact limit");
  for (const op of ["D", "T1", "T2", "T3", "W", ...durableJournal ? ["J2"] : []]) {
    const form = artifacts.forms[op];
    if (!form) throw Error("C7 worker: missing artifacts for " + op);
    for (const path of [form.wasm, form.zkey, form.vk]) {
      const meta = artifacts.files[path];
      if (typeof path !== "string" || !meta || !Number.isSafeInteger(meta.bytes) || meta.bytes <= 0 || meta.bytes > maxArtifactBytes || !/^[0-9a-f]{64}$/.test(meta.sha256)) throw Error("C7 worker: invalid artifact pin");
    }
  }
  if (durableJournal && !buildTransactions) throw Error("C7 durable worker requires transaction construction");
  const joinWallet = createC7JoinWallet({ expectedGenesis, expectedCommitment, kind });
  const wallet = createC7OperationWallet({ expectedGenesis, expectedCommitment, kind });
  const pool = { network, domain, assetId }, fetcher = fetchArtifact ?? ((path) => fetch(new URL(path, artifactBaseUrl)));
  const chunkSource = fetchChunk || chunkBaseUrl ? c7PoolChunkFiles({ fetchChunk, baseUrl: chunkBaseUrl }) : void 0;
  const poolState = new C7PoolState();
  let journal = null, birthHeight = null;
  let identity = null, scan = null, busy = false, stopped = false, epoch = 0, rpcId = 0, controller = null;
  let viewTags = null;
  function viewTagPool() {
    if (viewTags || viewTagThreads < 2 || !identity) return viewTags;
    const workers = [];
    try {
      for (let i = 0; i < viewTagThreads; i++) workers.push(spawnViewTagWorker());
      viewTags = createC7ViewTagPool({ viewKey: identity.incomingViewKey(), workers });
    } catch {
      for (const w of workers) try {
        w.terminate();
      } catch {
      }
      viewTags = null;
    }
    return viewTags;
  }
  function closeViewTags() {
    viewTags?.close();
    viewTags = null;
  }
  const calls = /* @__PURE__ */ new Map(), post = (m) => {
    if (!stopped) scope.postMessage(m);
  };
  function live(token) {
    if (stopped || token !== epoch || controller?.signal.aborted) throw Error("C7 worker: cancelled/locked");
  }
  function rpc(method, params = [], token = epoch) {
    live(token);
    if (!READ_RPC.has(method)) throw Error("C7 worker: read-only RPC required");
    return new Promise((resolve, reject) => {
      const id = ++rpcId;
      calls.set(id, { resolve, reject, token });
      post({ type: "rpc", id, method, params });
    });
  }
  function storage(type, key, extra = {}, token = epoch) {
    live(token);
    return new Promise((resolve, reject) => {
      const id = ++rpcId;
      calls.set(id, { resolve, reject, token });
      post({ type, id, key, ...extra });
    });
  }
  function journalSummary() {
    if (journal?.value) post({ type: "journal", operations: journal.summaries() });
  }
  async function openJournal(data, token) {
    if (!identity || !durableJournal) throw Error("C7 durable identity required");
    const next = new C7PrivateJournal({
      identity,
      genesis: expectedGenesis,
      commitment: expectedCommitment,
      packetOptions: { kind, manifest },
      read: (key) => storage("journal-read", key, {}, token),
      compareAndSwap: (key, expected, replacement) => storage("journal-write", key, { expected, replacement }, token),
      assertLive: () => live(token)
    });
    await next.open({ create: !!data.create, backup: data.backup?.cipher, birth: data.birth ?? null });
    live(token);
    journal = next;
    if (journal.value.issued > 1) identity.setIssued(journal.value.issued);
    reservations = journal.reservations();
    journalSummary();
  }
  const receiving = () => describeReceiving(identity, scan);
  function recipientOf(input) {
    try {
      if (typeof input === "string" && input.trim()[0] !== "{") return decodeC7Address(input.trim(), pool);
      const value = typeof input === "string" ? JSON.parse(input) : input;
      if (!isC7Descriptor(value)) throw Error("not a version 3 descriptor");
      return decodeC7Address(encodeC7Address(value, network), pool);
    } catch (e) {
      throw Error(`Recipient is not a C7 private address of this pool (${e?.reason ?? e?.message ?? e})`);
    }
  }
  function cancel() {
    epoch++;
    controller?.abort();
    closeViewTags();
    identity?.lock();
    identity = null;
    scan = null;
    journal = null;
    for (const c of calls.values()) c.reject(Error("C7 worker: cancelled/locked"));
    calls.clear();
  }
  function postScan(result) {
    const heldCms = new Set(reservations.map((r) => r.cm)), heldNfs = new Set(reservations.map((r) => r.nf));
    for (const n of result.notes) {
      n.reserved = heldCms.has(hex10(n.cm)) || heldNfs.has(hex10(n.nf));
      n.spendable = !n.reserved && !!n.root && result.status.readyToPay;
    }
    if (durableJournal && !journal) for (const n of result.notes) {
      n.reserved = true;
      n.spendable = false;
    }
    result.spendableAtomic = String(result.notes.filter((n) => n.spendable).reduce((v, n) => v + BigInt(n.amountAtomic), 0n));
    post({
      type: "scan",
      result: {
        historyReady: !durableJournal || !!journal,
        status: { ...result.status },
        tip: result.tip,
        statePoint: result.statePoint,
        reserveAtomic: result.reserveAtomic,
        balanceAtomic: result.balanceAtomic,
        spendableAtomic: result.spendableAtomic,
        notes: result.notes.map((n) => ({ cm: hex10(n.cm), amountAtomic: n.amountAtomic, spendable: n.spendable, reserved: n.reserved }))
      },
      addresses: describeReceiving(identity, result)
    });
  }
  const stageText = (p) => p.phase === "state" ? `Reading the sealed ${generation} pool history: part ${p.chunk} of ${p.chunks}` : p.phase === "rows" ? p.strategy === "blocks" ? `Reading ${generation} block ${p.height} / ${p.target}` : `Checking pool operation at block ${p.height} (chain snapshot ${p.target})` : p.phase === "reorganized" ? "The chain changed: reading the pool again from the last common block" : p.phase === "sealed" ? `Sealing ${generation} pool history part ${p.chunk}` : p.phase === "detecting" ? `Looking for this wallet's notes in older pool history: part ${p.chunk} of ${p.chunks}` : p.phase === "verifying" ? "Checking the scanned chain" : p.phase === "spends" ? "Verifying the spends of the pool" : p.phase === "complete" ? `${generation} synchronized through block ${p.height}` : `Reading confirmed ${generation} pool history`;
  async function refresh(token, { detectionBudgetMs = Infinity } = {}) {
    if (durableJournal && journal) {
      await journal.reload();
      reservations = journal.reservations();
    }
    post({ type: "stage", message: `Reading confirmed ${generation} pool history` });
    const recovered = await scanC7Pool({
      rpc: (m, p) => rpc(m, p, token),
      deployment: pinned,
      identity,
      reserved: reservations,
      chunkSource,
      pool: poolState,
      birthHeight: await birthOf(token),
      viewTags: viewTagPool(),
      detectionBudgetMs,
      checkpointStore: durableJournal ? {
        read: (key) => storage("journal-read", key, {}, token),
        compareAndSwap: (key, expected, replacement) => storage("journal-write", key, { expected, replacement }, token),
        // The host answers null when its store keeps every entry.
        remove: async (key) => {
          const removed = await storage("journal-remove", key, {}, token);
          if (removed !== true && removed !== null) throw Error("C7 host store removal");
          return removed === true;
        }
      } : void 0,
      signal: controller.signal,
      // The balance as read, before the spends of the pool are verified: the host shows it while they are.
      onState: (result) => {
        live(token);
        postScan(result);
      },
      onProgress: (p) => {
        live(token);
        post({ type: "stage", message: stageText(p), progress: structuredClone(p) });
      }
    });
    live(token);
    scan = recovered;
    post({ type: "stage", message: "Updating encrypted operation history" });
    if (durableJournal && journal) {
      await journal.reconcile(scan);
      reservations = journal.reservations();
      journalSummary();
    }
    postScan(scan);
  }
  async function birthOf(token) {
    const birth2 = durableJournal ? journal?.birth : null;
    if (!birth2) return birthHeight;
    let hash3 = null;
    try {
      hash3 = await rpc("getblockhash", [birth2.height], token);
    } catch {
      live(token);
    }
    return hash3 === birth2.hash ? birth2.height : null;
  }
  async function withPaths(notes, token) {
    for (const n of notes) {
      await scan.notePath(n);
      live(token);
    }
    return notes;
  }
  async function load(path, token) {
    const result = await loadVerifiedArtifact({
      path,
      artifacts,
      fetchArtifact: fetcher,
      maxBytes: maxArtifactBytes,
      onProgress: (percent) => {
        live(token);
        post({ type: "stage", message: `Loading ${path} \xB7 ${percent}%` });
      }
    });
    live(token);
    return result;
  }
  async function prepare(data, token) {
    if (!identity) throw Error("C7 worker: unlock first");
    if (durableJournal && !journal) throw Error("C7 operation history required before preparing; restore or explicitly create it");
    if (!snarkjs) throw Error("C7 worker: snarkjs required");
    await refresh(token, PAYING);
    const options = { manifest, fee: data.fee };
    let plan;
    if (data.action === "join") {
      if (!Array.isArray(data.notes) || data.notes.length !== 2 || data.notes[0] === data.notes[1]) throw Error("Two distinct notes required");
      const consumed = data.notes.map((cm) => scan.notes.find((n) => hex10(n.cm) === cm && n.spendable));
      if (consumed.some((n) => !n) || hex10(consumed[0].root) !== hex10(consumed[1].root)) throw Error("Two mature owned notes under one root required");
      await withPaths(consumed, token);
      plan = identity.prepareC7Join(joinWallet, { ...options, consumed });
      plan.operation = "J2";
    } else if (data.action === "deposit") {
      plan = identity.prepareC7Deposit(wallet, {
        ...options,
        amountAtomic: data.amountAtomic,
        funding: unhex7(data.funding, 36),
        fundingValue: data.fundingValue,
        ...data.recipient === void 0 ? {} : { recipient: recipientOf(data.recipient) }
      });
    } else {
      const consumed = scan.notes.find((n) => hex10(n.cm) === data.note && n.spendable);
      if (!consumed) throw Error("C7 worker: selected note is unavailable, immature or reserved");
      await withPaths([consumed], token);
      if (data.action === "withdraw") plan = identity.prepareC7Withdrawal(wallet, { ...options, consumed, amountAtomic: data.amountAtomic, payoutScript: unhex7(data.payoutScript) });
      else if (data.action === "transfer") {
        if (!Array.isArray(data.recipients) || data.recipients.length < 1 || data.recipients.length > 3) throw Error("C7 worker: one to three recipients required");
        const outputs = data.recipients.map((r) => ({ amountAtomic: r.amountAtomic, recipient: recipientOf(r.recipient) }));
        const remainder = money3(consumed.amountAtomic) - money3(options.fee) - outputs.reduce((n, o) => n + money3(o.amountAtomic), 0n);
        if (remainder < 0n) throw Error("C7 worker: insufficient selected note");
        if (remainder > 0n) outputs.push({ amountAtomic: String(remainder), isChange: true });
        if (outputs.length > 3) throw Error("C7 worker: maximum three outputs including change");
        plan = identity.prepareC7Transfer(wallet, { ...options, consumed, operation: "T" + outputs.length, outputs });
      } else throw Error("C7 worker: unsupported action");
    }
    live(token);
    if (!artifacts.forms[plan.operation]) throw Error("C7 missing operation parameters");
    const txForm = plan.operation === "W" ? plan.created?.length ? "W_partial_change" : "W_partial_no_change" : void 0;
    assertPoolFee(plan.operation, data.fee, { form: txForm, ...data.feeRatePerKvB === void 0 ? {} : { feeRatePerKvB: data.feeRatePerKvB } });
    let operationId;
    if (durableJournal) operationId = await journal.reserve({ action: data.action, resources: plan.resources, funding: data.action === "deposit" ? data.fundingPoint : void 0 });
    live(token);
    const form = artifacts.forms[plan.operation];
    const wasm = await load(form.wasm, token), zkey = await load(form.zkey, token), vk = JSON.parse(new TextDecoder().decode(await load(form.vk, token)));
    const result = await (data.action === "join" ? joinWallet : wallet).prove(plan, { api: snarkjs, wasm, zkey, vk, signal: controller.signal, stage: (message2) => {
      live(token);
      post({ type: "stage", message: message2 });
    } });
    live(token);
    if (buildTransactions) {
      await refresh(token, PAYING);
      result.transaction = await buildC7Transaction({ packet: result.packet, scan, manifest, deployment: pinned, funding: await fundingCoin(data.fundingPoint, result.packet, token) });
      live(token);
    }
    if (durableJournal) {
      await journal.prepared(operationId, result);
      journalSummary();
    } else reservations.push(...plan.resources);
    post({ type: "prepared", result: { ...result, operationId, ...!durableJournal ? { resources: structuredClone(plan.resources) } : {}, requiresDurableJournal: true } });
  }
  async function fundingCoin(point3, packet, token) {
    const p = readC7Packet(packet, { manifest });
    if (p.operation !== "D") return void 0;
    const chosen = point3 ?? hex10(p.funding.slice(0, 32).reverse()) + ":" + new DataView(p.funding.buffer, p.funding.byteOffset + 32, 4).getUint32(0, true);
    const [txid, index] = chosen.split(":");
    if (hex10(c7Outpoint(chosen)) !== hex10(p.funding)) throw Error("C7 funding point mismatch");
    const coin = await rpc("gettxout", [txid, Number(index), true], token);
    live(token);
    if (!coin || coin.confirmations < 1) throw Error("C7 confirmed funding coin unavailable");
    return { point: chosen, valueAtomic: String(rpcAmountToSatoshis(coin.value)), script: coin.scriptPubKey.hex };
  }
  async function rebuild(id, token) {
    if (!journal) throw Error("C7 journal must be open");
    await refresh(token, PAYING);
    const op = journal.operation(id), packet = unhex7(op.packet), p = readC7Packet(packet, { manifest }), form = artifacts.forms[p.operation];
    const vk = JSON.parse(new TextDecoder().decode(await load(form.vk, token)));
    if (JSON.stringify(op.publicSignals) !== JSON.stringify(p.publics.map((b) => String(BigInt("0x" + hex10(b))))) || !await snarkjs.groth16.verify(vk, op.publicSignals, op.proof) || hex10(c7ProofBytes(op.proof)) !== hex10(p.proof)) throw Error("C7 stored proof mismatch");
    live(token);
    const transaction = await buildC7Transaction({ packet, scan, manifest, deployment: pinned, funding: await fundingCoin(op.funding, packet, token) });
    live(token);
    await journal.edit((v) => {
      const o = v.operations.find((o2) => o2.id === id);
      o.transaction = transaction;
      delete o.signed;
    });
    live(token);
    journalSummary();
    post({ type: "prepared", result: { operationId: id, packet, packetId: op.packetId, transaction, requiresDurableJournal: true } });
  }
  async function recordSigned(data, token) {
    if (!journal) throw Error("C7 journal must be open");
    await journal.reload();
    const op = journal.operation(data.id);
    const original = readC7RawTransaction(op.transaction.raw), signed = readC7RawTransaction(data.raw), i = op.transaction.funding?.index;
    const shape = (t) => JSON.stringify({ version: t.version, locktime: t.locktime, outputs: t.outputs, refs: t.refs, inputs: t.inputs.map((n, index) => ({ ...n, ...index === i ? { scriptSig: "", witness: [] } : {} })) });
    if (shape(original) !== shape(signed) || c7Intent(data.raw, pinned).operationId !== op.transaction.intent.operationId) throw Error("C7 signed transaction changed private intent");
    if (i !== void 0) {
      const input = signed.inputs[i], script = op.transaction.funding.script;
      if (script.startsWith("76a914")) {
        const b = unhex7(input.scriptSig), n = b[0];
        if (n < 9 || n > 73 || b.length < n + 2 || b[n] !== 1 || input.witness.length) throw Error("C7 funding must use SIGHASH_ALL");
      } else {
        const signature = input.witness[1];
        if (!signature || !signature.endsWith("01") || !["01", "02"].includes(input.witness[0])) throw Error("C7 funding must use SIGHASH_ALL");
      }
    } else if (data.raw !== op.transaction.raw) throw Error("C7 spend needs no transparent signature");
    await journal.edit((v) => {
      v.operations.find((o) => o.id === data.id).signed = { raw: data.raw, txid: signed.txid };
    });
    live(token);
    post({ type: "signed", result: { operationId: data.id, raw: data.raw, txid: signed.txid, inputPoints: op.transaction.inputPoints } });
    journalSummary();
  }
  scope.onmessage = async ({ data }) => {
    if (stopped) return;
    if (data?.type === "rpc-result" || data?.type === "journal-result") {
      const c = calls.get(data.id);
      if (!c) return;
      calls.delete(data.id);
      if (c.token !== epoch) c.reject(Error("C7 worker: stale RPC"));
      else data.error !== void 0 && data.error !== null ? c.reject(Error(String(data.error) || "C7 host request failed")) : c.resolve(data.result);
      return;
    }
    if (data?.type === "lock") {
      cancel();
      post({ type: "done" });
      return;
    }
    if (busy) {
      post({ type: "error", message: "C7 worker: another operation is running" });
      return;
    }
    busy = true;
    controller = new AbortController();
    const token = epoch;
    try {
      data = structuredClone(data);
      if (singleThread) {
        Object.defineProperty(scope.navigator ?? {}, "hardwareConcurrency", { value: 1, configurable: true });
        scope.Worker = void 0;
      }
      if (data.type === "create" || data.type === "restore") throw Error("C7 worker: the private wallet is derived from the wallet words");
      if (data.type === "derive") {
        closeViewTags();
        identity?.lock();
        identity = null;
        scan = null;
        journal = null;
        if (data.birthHeight !== void 0 && data.birthHeight !== null && !(Number.isSafeInteger(data.birthHeight) && data.birthHeight >= 0)) throw Error("C7 worker: birth height");
        birthHeight = data.birthHeight ?? null;
        const next = await C7WalletIdentity.fromMnemonic({
          ...pool,
          mnemonic: data.mnemonic,
          passphrase: data.passphrase ?? "",
          family: data.family,
          zkPassphrase: data.zkPassphrase ?? "",
          account: data.account,
          gap: data.gap,
          issued: data.issued
        });
        try {
          live(token);
        } catch (e) {
          next.lock();
          throw e;
        }
        identity = next;
        post({ type: "identity", recipient: identity.recipient(), backup: identity.backupJson(), addresses: receiving() });
      } else if (data.type === "journal-open") {
        await openJournal(data, token);
      } else if (data.type === "journal-backup") {
        if (!journal) throw Error("C7 journal required");
        post({ type: "backup", result: { ...journal.backup(), identityBackup: identity.backupJson() } });
      } else if (data.type === "rebuild") {
        await rebuild(data.id, token);
      } else if (data.type === "record-signed") {
        await recordSigned(data, token);
      } else if (data.type === "record-broadcast") {
        if (!journal) throw Error("C7 journal required");
        await journal.edit((v) => {
          const o = v.operations.find((o2) => o2.id === data.id);
          if (!o?.signed || o.outcome) throw Error("C7 signed operation required");
          o.attempts.push({ txid: o.signed.txid, raw: o.signed.raw });
        });
        journalSummary();
      } else if (data.type === "release-draft") {
        if (!journal) throw Error("C7 journal required");
        await journal.releaseDraft(data.id);
        journalSummary();
      } else if (data.type === "scan") {
        if (!identity) throw Error("C7 worker: unlock first");
        const budget = data.detectionBudgetMs ?? Infinity;
        if (budget !== Infinity && !(Number.isFinite(budget) && budget >= 0)) throw Error("C7 worker: detection budget");
        await refresh(token, { detectionBudgetMs: budget });
      } else if (data.type === "forget-birth") {
        if (!identity) throw Error("C7 worker: unlock first");
        birthHeight = null;
        if (durableJournal && journal?.birth) {
          await journal.forgetBirth();
          live(token);
        }
      } else if (data.type === "prepare") await prepare(data, token);
      else if (data.type === "new-address") {
        if (!identity) throw Error("C7 worker: unlock first");
        if (durableJournal && !journal) throw Error("C7 journal required");
        identity.issueNext({ force: !!data.force });
        if (durableJournal) {
          await journal.edit((v) => {
            v.issued = identity.issued;
          });
        }
        post({ type: "addresses", recipient: identity.recipient(), addresses: receiving() });
      } else throw Error("C7 worker: unknown request");
      live(token);
      post({ type: "done" });
    } catch (e) {
      if (!stopped && token === epoch) post({ type: "error", message: e instanceof Error ? e.message : String(e) });
    } finally {
      busy = false;
      controller = null;
    }
  };
  return { stop() {
    cancel();
    stopped = true;
    scope.onmessage = null;
  } };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ATOMIC_PER_XNA,
  BN254_SCALAR_FIELD,
  C6WorkerClient,
  C7Account,
  C7Error,
  C7MemoryStore,
  C7PoolState,
  C7WalletIdentity,
  C7WorkerClient,
  C7_BIRTH_MARGIN,
  C7_CHUNK_RECORDS_BYTES,
  C7_CHUNK_STATE_BYTES,
  C7_COMPACT_RECORD_BYTES,
  C7_DERIVATION,
  C7_PROFILE,
  C7_RECORD_BYTES,
  IndexedDbJournalStore,
  IndexedDbSponsorStore,
  LEGACY_P2PKH,
  MAX_ARTIFACT_BYTES,
  MAX_ATOMIC,
  MAX_C7_POOL_CHUNK_BYTES,
  NZK_ARGON2ID,
  NZK_DEFAULT_GAP,
  NZK_DERIVATION,
  NZK_FAMILIES,
  NZK_HRP,
  NZK_MAX_GAP,
  POOL_FORMS,
  POOL_MIN_RELAY_FEE_PER_KVB,
  POOL_READ_RPC_METHODS,
  RESET_TESTNET_GENESIS,
  WORK_WEIGHT_PER_POSEIDON_PERMUTATION,
  admitTransaction,
  assertPoolChain,
  assertPoolFee,
  bech32mDecode,
  bech32mEncode,
  buildC6Transaction,
  buildC7Transaction,
  c7CompactRecord,
  c7Context,
  c7InstanceTag,
  c7Intent,
  c7PoolChunkFiles,
  c7PoolDomain,
  c7PoolDownloadEstimate,
  c7ViewTagMatches,
  c7WalletBirth,
  c7XnaAssetId,
  checkPoolCoin,
  confirmedPoolCoins,
  createC6JoinWallet,
  createC6OperationWallet,
  createC7JoinWallet,
  createC7OperationWallet,
  createC7ViewTagPool,
  createWalletServiceRpc,
  decodeC7Address,
  decodeField,
  decodeNote,
  deriveNullifierKey,
  deriveOwner,
  deriveZkRoot,
  describeReceiving,
  encodeC7Address,
  encodeField,
  encodeNote,
  formatXna,
  inspectFundingTransaction,
  isC7Descriptor,
  isPoolReadRpc,
  loadVerifiedArtifact,
  noteCommitment,
  noteNullifier,
  openVault,
  parseXna,
  poolPoseidonWork,
  poolRequiredFee,
  poolVirtualSize,
  poseidonBytes,
  poseidonPermutation,
  publicationStatus,
  publishTransaction,
  readC6Packet,
  readC7Packet,
  recheckInputs,
  rpcAmountToSatoshis,
  scanC6Pool,
  scanC7Pool,
  sealC7Note,
  sealVault,
  serveC7ViewTags,
  startC6PoolWorker,
  startC7PoolWorker,
  validateC7Deployment,
  walletSeedFromMnemonic,
  withdrawalScript
});
/*! Bundled license information:

@noble/ciphers/utils.js:
  (*! noble-ciphers - MIT License (c) 2023 Paul Miller (paulmillr.com) *)

@noble/hashes/utils.js:
  (*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) *)

@scure/base/index.js:
  (*! scure-base - MIT License (c) 2022 Paul Miller (paulmillr.com) *)

@scure/bip39/index.js:
  (*! scure-bip39 - MIT License (c) 2022 Patricio Palladino, Paul Miller (paulmillr.com) *)

@noble/curves/utils.js:
@noble/curves/abstract/modular.js:
@noble/curves/abstract/curve.js:
@noble/curves/abstract/edwards.js:
@noble/curves/ed25519.js:
  (*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) *)
*/
//# sourceMappingURL=index.cjs.map
