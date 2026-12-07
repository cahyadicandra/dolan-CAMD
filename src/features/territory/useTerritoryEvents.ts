import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { useTerritory } from '../../context/TerritoryContext';

export function useTerritoryEvents() {
  const router = useRouter();
  const { turn, myTeamId } = useTerritory();

  useEffect(() => {
    // Navigasi otomatis sesuai fase turn saat ini
    if (turn.season > turn.totalSeasons) {
      router.replace('/arena/territory/finish');
      return;
    }

    const isMyTurn = turn.teamId === myTeamId;

    if (!isMyTurn) {
      router.replace('/arena/territory/watch');
      return;
    }

    if (turn.phase === 'pick') {
      router.replace('/arena/territory/pick');
    } else if (turn.phase === 'discuss') {
      router.replace('/arena/territory/discuss');
    } else if (turn.phase === 'reveal') {
      router.replace('/arena/territory/reveal');
    }
  }, [turn.season, turn.totalSeasons, turn.phase, turn.teamId, myTeamId, router]);
}
