export type ModeId = 'commercial' | 'selfhosted' | 'dragon';

export interface Hop {
  id: string;
  label: string;
  kind: 'you' | 'isp' | 'relay' | 'exit' | 'web';
  bad?: boolean;
}

export interface Mode {
  id: ModeId;
  label: string;
  tagline: string;
  hops: Hop[];
  lossPct: [number, number];
  rttMs: [number, number];
  downMBs: [number, number];
  verdict: string;
  calls: 'freezes' | 'choppy' | 'clean';
  note: string;
}

export const modeOrder: ModeId[] = ['commercial', 'selfhosted', 'dragon'];

export const modes: Record<ModeId, Mode> = {
  commercial: {
    id: 'commercial',
    label: 'Typical commercial VPN',
    tagline: 'Encrypted tunnel over the same congested ISP route',
    hops: [
      { id: 'you', label: 'Da Nang (Viettel)', kind: 'you' },
      { id: 'isp', label: 'Congested ISP hop', kind: 'isp', bad: true },
      { id: 'exit', label: 'European VPN exit', kind: 'exit' },
      { id: 'web', label: 'Teams / Target host', kind: 'web' },
    ],
    lossPct: [15, 27],
    rttMs: [190, 200],
    downMBs: [0.02, 0.02],
    verdict: 'Raw and tunnel loss are identical — TCP stalls to about 20–45 KB/s.',
    calls: 'freezes',
    note: 'We did not benchmark any specific provider; the loss sits on your ISP’s route, before any VPN.',
  },
  selfhosted: {
    id: 'selfhosted',
    label: 'Self-hosted OpenVPN',
    tagline: 'Your own European server, still riding the same ISP route',
    hops: [
      { id: 'you', label: 'Da Nang (Viettel)', kind: 'you' },
      { id: 'isp', label: 'Congested ISP hop', kind: 'isp', bad: true },
      { id: 'exit', label: 'Nuremberg server', kind: 'exit' },
      { id: 'web', label: 'Teams / Target host', kind: 'web' },
    ],
    lossPct: [15, 27],
    rttMs: [190, 200],
    downMBs: [0.02, 0.02],
    verdict: 'Tested to Hetzner Nuremberg: 15–27% loss (up to 40% in some runs), 0.02 MB/s.',
    calls: 'freezes',
    note: 'Changing packet size or running inside an encrypted tunnel did not alter the loss.',
  },
  dragon: {
    id: 'dragon',
    label: 'Dragon Nomad relay',
    tagline: 'Clean Singapore relay + exit node + BBR TCP acceleration',
    hops: [
      { id: 'you', label: 'Da Nang (Viettel)', kind: 'you' },
      { id: 'relay', label: 'Singapore relay', kind: 'relay' },
      { id: 'exit', label: 'EU / US exit', kind: 'exit' },
      { id: 'web', label: 'Teams / Target host', kind: 'web' },
    ],
    lossPct: [0, 0],
    rttMs: [200, 230],
    downMBs: [2.5, 2.8],
    verdict:
      '0% loss across both legs (36–49 ms + 162–182 ms); from unusably slow to about 20 Mbit/s on a congested route.',
    calls: 'clean',
    note: 'Measured on a clean local link. Uploads and UDP/QUIC (some video calls) are not accelerated by BBR; weak Wi-Fi can add 15–40% loss.',
  },
};
