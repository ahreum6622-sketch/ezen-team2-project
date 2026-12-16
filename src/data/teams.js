// LCK 10개 팀 기본 정보
// color: 팀 상징색 (임시로 정한 색이에요. 바꾸고 싶으면 여기 숫자만 고치면 앱 전체가 바뀌어요)
// name: 언어별 팀 이름 (ko 한국어 · en 영어 · zh 중국어 · vi 베트남어)

export const TEAMS = [
  {
    id: 't1', abbr: 'T1', color: '#E4002B',
    name: { ko: 'T1', en: 'T1', zh: 'T1', vi: 'T1' },
    fullName: { ko: '티원', en: 'T1', zh: 'T1', vi: 'T1' },
    motto: 'TO INSPIRE THE BEST GAME IN YOU',
    site: 'www.t1.gg',
  },
  {
    id: 'gen', abbr: 'GEN', color: '#B8955A',
    name: { ko: '젠지', en: 'Gen.G', zh: 'Gen.G', vi: 'Gen.G' },
    fullName: { ko: '젠지 이스포츠', en: 'Gen.G Esports', zh: 'Gen.G 电竞', vi: 'Gen.G Esports' },
    site: 'geng.gg',
  },
  {
    id: 'hle', abbr: 'HLE', color: '#FF6B01',
    name: { ko: '한화생명', en: 'Hanwha Life', zh: '韩华生命', vi: 'Hanwha Life' },
    fullName: { ko: '한화생명e스포츠', en: 'Hanwha Life Esports', zh: '韩华生命电竞', vi: 'Hanwha Life Esports' },
  },
  {
    id: 'dk', abbr: 'DK', color: '#21C6C0',
    name: { ko: '디플러스 기아', en: 'Dplus KIA', zh: 'Dplus KIA', vi: 'Dplus KIA' },
    fullName: { ko: '디플러스 기아', en: 'Dplus KIA', zh: 'Dplus KIA', vi: 'Dplus KIA' },
  },
  {
    id: 'kt', abbr: 'KT', color: '#F4333C',
    name: { ko: 'KT 롤스터', en: 'KT Rolster', zh: 'KT Rolster', vi: 'KT Rolster' },
    fullName: { ko: 'KT 롤스터', en: 'KT Rolster', zh: 'KT Rolster', vi: 'KT Rolster' },
  },
  {
    id: 'ns', abbr: 'NS', color: '#D7263D',
    name: { ko: '농심', en: 'Nongshim', zh: '农心', vi: 'Nongshim' },
    fullName: { ko: '농심 레드포스', en: 'Nongshim RedForce', zh: '农心 RedForce', vi: 'Nongshim RedForce' },
  },
  {
    id: 'bfx', abbr: 'BFX', color: '#F5B700',
    name: { ko: 'BNK 피어엑스', en: 'BNK FearX', zh: 'BNK FearX', vi: 'BNK FearX' },
    fullName: { ko: 'BNK 피어엑스', en: 'BNK FearX', zh: 'BNK FearX', vi: 'BNK FearX' },
  },
  {
    id: 'bro', abbr: 'BRO', color: '#13B57A',
    name: { ko: '한진 브리온', en: 'Hanjin BRION', zh: '韩进 BRION', vi: 'Hanjin BRION' },
    fullName: { ko: '한진 브리온', en: 'Hanjin BRION', zh: '韩进 BRION', vi: 'Hanjin BRION' },
  },
  {
    id: 'drx', abbr: 'DRX', color: '#3D6DFF',
    name: { ko: '키움 DRX', en: 'Kiwoom DRX', zh: 'Kiwoom DRX', vi: 'Kiwoom DRX' },
    fullName: { ko: 'DRX', en: 'Kiwoom DRX', zh: 'Kiwoom DRX', vi: 'Kiwoom DRX' },
  },
  {
    id: 'dns', abbr: 'DNS', color: '#00A7E1',
    name: { ko: 'DN 수퍼스', en: 'DN SOOPers', zh: 'DN SOOPers', vi: 'DN SOOPers' },
    fullName: { ko: 'DN 수퍼스', en: 'DN SOOPers', zh: 'DN SOOPers', vi: 'DN SOOPers' },
  },
]

export const teamById = (id) => TEAMS.find((t) => t.id === id)
