import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { RecordMatchModal } from './components/RecordMatchModal';
import { PasswordModal } from './components/PasswordModal';

import { HomeView } from './views/HomeView';
import { OverallStatsView } from './views/OverallStatsView';
import { MonthlyStatsView } from './views/MonthlyStatsView';
import { YearlyStatsView } from './views/YearlyStatsView';
import { ScoreSheetsView } from './views/ScoreSheetsView';
import { MatchListView } from './views/MatchListView';
import { LeagueCreateView } from './views/LeagueCreateView';
import { LeagueListView } from './views/LeagueListView';
import { LeagueDetailView } from './views/LeagueDetailView';
import { LeagueMatchRecordView } from './views/LeagueMatchRecordView';
import { RuleRegisterView } from './views/RuleRegisterView';
import { RuleListView } from './views/RuleListView';
import { PlayerManagementView } from './views/PlayerManagementView';
import { MilestoneDrawView } from './views/MilestoneDrawView';
import { ParlorsView } from './views/ParlorsView';
import { PricingView } from './views/PricingView';
import { ContactFaqView } from './views/ContactFaqView';

import {
  getStoredMatches,
  saveStoredMatches,
  getStoredPlayers,
  saveStoredPlayers,
  getStoredRules,
  saveStoredRules,
  getStoredLeagues,
  saveStoredLeagues,
  getStoredParlors,
  getStoredMilestones,
  saveStoredMilestones,
} from './utils/storage';
import { MatchRecord, Player, MahjongRule, League, GameMode } from './types';

export default function App() {
  const [currentView, setCurrentView] = useState<string>('home');
  const [recordModalOpen, setRecordModalOpen] = useState(false);
  const [selectedLeagueId, setSelectedLeagueId] = useState<string | null>(null);

  // Edit Mode & Password Check State
  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState<boolean>(false);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);

  const executeWithEditAuth = (action: () => void) => {
    if (isEditMode) {
      action();
    } else {
      setPendingAction(() => action);
      setPasswordModalOpen(true);
    }
  };

  const handlePasswordSuccess = () => {
    setIsEditMode(true);
    setPasswordModalOpen(false);
    if (pendingAction) {
      pendingAction();
      setPendingAction(null);
    }
  };

  const handleToggleEditMode = () => {
    if (isEditMode) {
      setIsEditMode(false);
    } else {
      setPendingAction(null);
      setPasswordModalOpen(true);
    }
  };

  // Storage State
  const [matches, setMatches] = useState<MatchRecord[]>(getStoredMatches);
  const [players, setPlayers] = useState<Player[]>(getStoredPlayers);
  const [rules, setRules] = useState<MahjongRule[]>(getStoredRules);
  const [leagues, setLeagues] = useState<League[]>(getStoredLeagues);
  const [parlors] = useState(getStoredParlors);
  const [milestones] = useState(getStoredMilestones);

  // Sync back to storage on update
  useEffect(() => {
    saveStoredMatches(matches);
  }, [matches]);

  useEffect(() => {
    saveStoredPlayers(players);
  }, [players]);

  useEffect(() => {
    saveStoredRules(rules);
  }, [rules]);

  useEffect(() => {
    saveStoredLeagues(leagues);
  }, [leagues]);

  // Handler for adding a new game
  const handleSaveMatch = (newMatch: MatchRecord) => {
    const updatedMatches = [newMatch, ...matches];
    setMatches(updatedMatches);

    // Update player match counts
    const updatedPlayers = players.map((p) => {
      const played = newMatch.scores.some((s) => s.playerId === p.id);
      return played ? { ...p, matchCount: p.matchCount + 1 } : p;
    });
    setPlayers(updatedPlayers);
  };

  // Handler for adding a new custom rule
  const handleSaveRule = (newRule: MahjongRule) => {
    const updatedRules = [newRule, ...rules];
    setRules(updatedRules);
  };

  // Handler for saving leagues
  const handleSaveLeague = (newLeague: League) => {
    const updatedLeagues = [newLeague, ...leagues];
    setLeagues(updatedLeagues);
    setSelectedLeagueId(newLeague.id);
  };

  // Handler for saving match from league detail
  const handleSaveMatchRecord = (newMatch: MatchRecord) => {
    setMatches((prev) => [newMatch, ...prev]);

    // Update player match counts
    const updatedPlayers = players.map((p) => {
      const played = newMatch.scores.some(
        (s) => s.playerId === p.id || s.playerName === p.name
      );
      return played ? { ...p, matchCount: p.matchCount + 1 } : p;
    });
    setPlayers(updatedPlayers);
  };

  // Handler for updating players list
  const handleSavePlayers = (updatedPlayers: Player[]) => {
    setPlayers(updatedPlayers);
  };

  // Handler for deleting a rule
  const handleDeleteRule = (ruleId: string) => {
    setRules((prev) => prev.filter((r) => r.id !== ruleId));
  };

  // Handler for deleting a league
  const handleDeleteLeague = (leagueId: string) => {
    setLeagues((prev) => prev.filter((l) => l.id !== leagueId));
  };

  // Handler for resetting all matches and players
  const handleResetAllData = () => {
    executeWithEditAuth(() => {
      setMatches([]);
      setPlayers([]);
      setDeletedMatches([]);
    });
  };

  // Deleted Matches state for restore functionality
  const [deletedMatches, setDeletedMatches] = useState<MatchRecord[]>([]);

  // Handler for deleting a match record
  const handleDeleteMatch = (matchId: string) => {
    const matchToDelete = matches.find((m) => m.id === matchId);
    if (!matchToDelete) return;

    setDeletedMatches((prev) => [matchToDelete, ...prev]);

    const updatedMatches = matches.filter((m) => m.id !== matchId);
    setMatches(updatedMatches);

    // Decrease player match counts
    const updatedPlayers = players.map((p) => {
      const played = matchToDelete.scores.some((s) => s.playerId === p.id);
      return played ? { ...p, matchCount: Math.max(0, p.matchCount - 1) } : p;
    });
    setPlayers(updatedPlayers);
  };

  // Handler for restoring last deleted match record
  const handleRestoreLastDeletedMatch = () => {
    if (deletedMatches.length === 0) return;
    const [matchToRestore, ...remainingDeleted] = deletedMatches;
    setDeletedMatches(remainingDeleted);

    setMatches((prev) => [matchToRestore, ...prev]);

    // Restore player match counts
    const updatedPlayers = players.map((p) => {
      const played = matchToRestore.scores.some((s) => s.playerId === p.id);
      return played ? { ...p, matchCount: p.matchCount + 1 } : p;
    });
    setPlayers(updatedPlayers);
  };

  // Handler for deleting all matches of a specific date and mode
  const handleDeleteMatchesByDate = (date: string, mode: GameMode) => {
    const matchesToDelete = matches.filter((m) => m.date === date && m.mode === mode);
    if (matchesToDelete.length === 0) return;

    const deleteIds = new Set(matchesToDelete.map((m) => m.id));
    const updatedMatches = matches.filter((m) => !deleteIds.has(m.id));
    setMatches(updatedMatches);

    // Update player match counts
    const updatedPlayers = players.map((p) => {
      const deletedCount = matchesToDelete.filter((m) =>
        m.scores.some((s) => s.playerId === p.id)
      ).length;
      return deletedCount > 0
        ? { ...p, matchCount: Math.max(0, p.matchCount - deletedCount) }
        : p;
    });
    setPlayers(updatedPlayers);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans antialiased selection:bg-emerald-500 selection:text-white">
      {/* Navigation Header */}
      <Header
        currentView={currentView}
        setCurrentView={setCurrentView}
        onOpenRecordModal={() => executeWithEditAuth(() => setRecordModalOpen(true))}
        isEditMode={isEditMode}
        onToggleEditMode={handleToggleEditMode}
      />

      {/* Main View Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {currentView === 'home' && (
          <HomeView
            matches={matches}
            players={players}
            onNavigate={setCurrentView}
            onOpenRecordModal={() => executeWithEditAuth(() => setRecordModalOpen(true))}
          />
        )}

        {currentView === 'overall' && (
          <OverallStatsView
            matches={matches}
            players={players}
            onNavigate={setCurrentView}
          />
        )}

        {currentView === 'monthly' && (
          <MonthlyStatsView
            matches={matches}
            players={players}
            onNavigate={setCurrentView}
          />
        )}

        {currentView === 'yearly' && (
          <YearlyStatsView
            matches={matches}
            players={players}
            onNavigate={setCurrentView}
          />
        )}

        {currentView === 'score_sheets' && (
          <ScoreSheetsView
            matches={matches}
            onNavigate={setCurrentView}
            onDeleteMatchesByDate={(date, mode) =>
              executeWithEditAuth(() => handleDeleteMatchesByDate(date, mode))
            }
          />
        )}

        {currentView === 'match_list' && (
          <MatchListView
            matches={matches}
            onNavigate={setCurrentView}
            onDeleteMatch={(id) => executeWithEditAuth(() => handleDeleteMatch(id))}
            onRestoreMatch={() => executeWithEditAuth(handleRestoreLastDeletedMatch)}
            deletedMatchesCount={deletedMatches.length}
          />
        )}

        {currentView === 'league_create' && (
          <LeagueCreateView
            rules={rules}
            players={players}
            onSaveLeague={(l) => executeWithEditAuth(() => handleSaveLeague(l))}
            onSavePlayers={(p) => executeWithEditAuth(() => handleSavePlayers(p))}
            onNavigate={setCurrentView}
          />
        )}

        {currentView === 'league_list' && (
          <LeagueListView
            leagues={leagues}
            players={players}
            matches={matches}
            onNavigate={setCurrentView}
            onSelectLeague={setSelectedLeagueId}
            onDeleteLeague={(id) => executeWithEditAuth(() => handleDeleteLeague(id))}
          />
        )}

        {currentView === 'league_detail' && (
          <LeagueDetailView
            league={
              leagues.find((l) => l.id === selectedLeagueId) ||
              leagues[0] || {
                id: 'l_default',
                name: '預設聯賽',
                type: 'individual',
                mode: '4p',
                ruleId: 'r1',
                ruleName: 'Mリーグルール',
                participantCount: 4,
                description: '',
                createdAt: '2026/08/03',
                playerIds: [],
              }
            }
            players={players}
            matches={matches}
            rules={rules}
            onNavigate={setCurrentView}
            onOpenRecordMatch={() =>
              executeWithEditAuth(() => setCurrentView('league_match_record'))
            }
            onDeleteMatch={(id) => executeWithEditAuth(() => handleDeleteMatch(id))}
            onRestoreMatch={() => executeWithEditAuth(handleRestoreLastDeletedMatch)}
            deletedMatchesCount={deletedMatches.length}
          />
        )}

        {currentView === 'league_match_record' && (
          <LeagueMatchRecordView
            league={
              leagues.find((l) => l.id === selectedLeagueId) ||
              leagues[0] || {
                id: 'l_default',
                name: '預設聯賽',
                type: 'individual',
                mode: '4p',
                ruleId: 'r1',
                ruleName: 'Mリーグルール',
                participantCount: 4,
                description: '',
                createdAt: '2026/08/03',
                playerIds: [],
              }
            }
            players={players}
            rules={rules}
            onSaveMatch={(m) => executeWithEditAuth(() => handleSaveMatchRecord(m))}
            onNavigate={setCurrentView}
          />
        )}

        {currentView === 'rule_register' && (
          <RuleRegisterView
            onSaveRule={(r) => executeWithEditAuth(() => handleSaveRule(r))}
            onNavigate={setCurrentView}
          />
        )}

        {currentView === 'rule_list' && (
          <RuleListView
            rules={rules}
            onNavigate={setCurrentView}
            onDeleteRule={(id) => executeWithEditAuth(() => handleDeleteRule(id))}
          />
        )}

        {currentView === 'players' && (
          <PlayerManagementView
            players={players}
            onSavePlayers={(p) => executeWithEditAuth(() => handleSavePlayers(p))}
            onNavigate={setCurrentView}
            onResetAllData={handleResetAllData}
          />
        )}

        {currentView === 'milestones' && (
          <MilestoneDrawView milestones={milestones} onNavigate={setCurrentView} />
        )}

        {currentView === 'parlors' && (
          <ParlorsView parlors={parlors} onNavigate={setCurrentView} />
        )}

        {currentView === 'pricing' && (
          <PricingView onNavigate={setCurrentView} />
        )}

        {currentView === 'contact' && (
          <ContactFaqView onNavigate={setCurrentView} />
        )}
      </main>

      {/* Footer */}
      <Footer onNavigateHome={() => setCurrentView('home')} />

      {/* Record Score Modal */}
      <RecordMatchModal
        isOpen={recordModalOpen}
        onClose={() => setRecordModalOpen(false)}
        rules={rules}
        players={players}
        onSaveMatch={handleSaveMatch}
      />

      {/* Password Authentication Modal */}
      <PasswordModal
        isOpen={passwordModalOpen}
        onClose={() => {
          setPasswordModalOpen(false);
          setPendingAction(null);
        }}
        onSuccess={handlePasswordSuccess}
      />
    </div>
  );
}
