type Palette = Partial<Record<
  'background' | 'surface' | 'panel' | 'text' | 'muted' | 'heading' | 'accent' |
  'mark' | 'divider' | 'keyword' | 'function' | 'string' | 'number', string
>>

interface Season {
  id: string
  from: string
  to: string
  dark: Palette
  paper: Palette
  decoration?: string
  logoClip?: string
  snow?: boolean
  music?: { title: string; src: string }
}

export const seasons: Season[] = [
  {
    id: 'new-year',
    from: '12-01',
    to: '01-07',
    decoration: '/assets/images/santa-hat.svg',
    snow: true,
    music: { title: '8-bit Jingle Bells', src: '/audio/jingle-108.mp3' },
    dark: {
      background: '#102122',
      surface: '#172e2e',
      panel: '#193333',
      text: '#d0dfdb',
      muted: '#9fbab5',
      heading: '#f6faf3',
      accent: '#ffce80',
      mark: '#ff8e89',
      divider: '#324d4b',
      keyword: '#ff9a9b',
      function: '#ffda95',
      string: '#91e4bf',
      number: '#99d5ff',
    },
    paper: {
      background: '#fcf8ee',
      surface: '#fffdf6',
      panel: '#edf2e9',
      text: '#374e49',
      muted: '#596e67',
      heading: '#153d34',
      accent: '#a52e40',
      mark: '#af6617',
      divider: '#d1dcd1',
      keyword: '#aa2c45',
      function: '#8a5313',
      string: '#136346',
      number: '#225d85',
    },
  },
  {
    id: 'birthday',
    from: '05-13',
    to: '05-13',
    decoration: '/assets/images/party-hat.svg',
    music: { title: '8-bit Happy Birthday', src: '/audio/happy-birthday.mp3' },
    dark: {
      background: '#171932',
      surface: '#202242',
      panel: '#26284b',
      text: '#e0def4',
      muted: '#b5b4d2',
      heading: '#fff8ef',
      accent: '#ff96bd',
      mark: '#ffcf68',
      divider: '#3e4165',
      keyword: '#f99fc9',
      function: '#c4b1ff',
      string: '#85e3d4',
      number: '#ffcf68',
    },
    paper: {
      background: '#fff7f2',
      surface: '#fffdf9',
      panel: '#f6eaf0',
      text: '#493b54',
      muted: '#766078',
      heading: '#322346',
      accent: '#aa215c',
      mark: '#8e530c',
      divider: '#e6d3db',
      keyword: '#aa215c',
      function: '#6544a2',
      string: '#106557',
      number: '#864e0c',
    },
  },
  {
    id: 'halloween',
    from: '10-25',
    to: '10-31',
    music: { title: '8-bit Spooky Waltz', src: '/audio/spooky-waltz.mp3' },
    logoClip: 'polygon(0 0, 44.44% 0, 48.61% 15.625%, 50.69% 0, 63.89% 0, 65.97% 15.625%, 70.14% 0, 100% 0, 100% 100%, 0 100%)',
    dark: {
      background: '#1b1624',
      surface: '#251f30',
      panel: '#2c2439',
      text: '#e1d8e6',
      muted: '#b8a9c5',
      heading: '#fff3de',
      accent: '#ffac57',
      mark: '#c59aff',
      divider: '#44354f',
      keyword: '#e7a3ff',
      function: '#ffc075',
      string: '#b5db87',
      number: '#aebeff',
    },
    paper: {
      background: '#fff3df',
      surface: '#fff9ee',
      panel: '#f5e6d6',
      text: '#493b4e',
      muted: '#715b72',
      heading: '#311d40',
      accent: '#a33c06',
      mark: '#754095',
      divider: '#e3ceb8',
      keyword: '#893880',
      function: '#934209',
      string: '#416120',
      number: '#4b4996',
    },
  },
]
