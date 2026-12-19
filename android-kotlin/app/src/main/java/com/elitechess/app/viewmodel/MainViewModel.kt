package com.elitechess.app.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.elitechess.app.data.AppState
import com.elitechess.app.data.AvatarConfig
import com.elitechess.app.data.BoardTheme
import com.elitechess.app.data.BotProfile
import com.elitechess.app.data.ChatMessage
import com.elitechess.app.data.EliteCatalog
import com.elitechess.app.data.FriendEntry
import com.elitechess.app.data.NavTab
import com.elitechess.app.data.PieceSetId
import com.elitechess.app.data.RecentMatch
import com.elitechess.app.data.StateRepository
import com.elitechess.app.utils.SoundFx
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class MainViewModel(application: Application) : AndroidViewModel(application) {
    private val repository = StateRepository(application)

    private val _appState = MutableStateFlow(AppState())
    val appState: StateFlow<AppState> = _appState.asStateFlow()

    private val _activeTab = MutableStateFlow(NavTab.HOME)
    val activeTab: StateFlow<NavTab> = _activeTab.asStateFlow()

    private val _showSplash = MutableStateFlow(true)
    val showSplash: StateFlow<Boolean> = _showSplash.asStateFlow()

    private val _playingBot = MutableStateFlow<BotProfile?>(null)
    val playingBot: StateFlow<BotProfile?> = _playingBot.asStateFlow()

    private val _openOverlay = MutableStateFlow<String?>(null) // "store", "empire", "profile"
    val openOverlay: StateFlow<String?> = _openOverlay.asStateFlow()

    private val _toast = MutableStateFlow<String?>(null)
    val toast: StateFlow<String?> = _toast.asStateFlow()

    init {
        viewModelScope.launch {
            val saved = repository.stateFlow.first()
            _appState.value = saved
        }
    }

    private fun updateState(transform: (AppState) -> AppState) {
        val next = transform(_appState.value)
        _appState.value = next
        viewModelScope.launch {
            repository.save(next)
        }
    }

    fun activeTheme(): BoardTheme {
        val id = _appState.value.activeThemeId
        return EliteCatalog.boardThemes.find { it.id == id } ?: EliteCatalog.boardThemes.first()
    }

    fun dismissSplash() {
        _showSplash.value = false
    }

    fun selectTab(tab: NavTab) {
        _activeTab.value = tab
        SoundFx.play("tap", _appState.value.soundEnabled)
    }

    fun openOverlay(name: String?) {
        _openOverlay.value = name
    }

    fun startBotGame(bot: BotProfile = EliteCatalog.bots[2]) {
        _playingBot.value = bot
        SoundFx.play("tap", _appState.value.soundEnabled)
    }

    fun exitBotGame() {
        _playingBot.value = null
    }

    fun notify(message: String) {
        _toast.value = message
        viewModelScope.launch {
            delay(2300)
            if (_toast.value == message) {
                _toast.value = null
            }
        }
    }

    fun finishMatch(result: String, reward: Int, opponent: String, moves: Int) {
        val entry = RecentMatch(
            id = "rm-${System.currentTimeMillis()}",
            opponent = opponent,
            result = result,
            moves = maxOf(1, moves),
            reward = reward,
            whenLabel = "Just now"
        )
        updateState { s ->
            s.copy(
                balance = s.balance + reward,
                recentMatches = (listOf(entry) + s.recentMatches).take(8)
            )
        }
        SoundFx.play(if (result == "win") "win" else "tap", _appState.value.soundEnabled)
    }

    fun completeCourseNode(nodeId: String, reward: Int) {
        updateState { s ->
            val already = nodeId in s.completedNodeIds
            s.copy(
                balance = if (already) s.balance else s.balance + reward,
                completedNodeIds = if (already) s.completedNodeIds else s.completedNodeIds + nodeId
            )
        }
        SoundFx.play("win", _appState.value.soundEnabled)
        notify("Lesson completed · +$reward \$CHESS")
    }

    fun resetCoursePath() {
        updateState { it.copy(completedNodeIds = emptyList()) }
        notify("Course path reset to start")
    }

    fun solvePuzzle(puzzleId: String, reward: Int) {
        updateState { s ->
            val solved = if (puzzleId in s.solvedPuzzleIds) s.solvedPuzzleIds else s.solvedPuzzleIds + puzzleId
            s.copy(
                balance = s.balance + reward,
                streak = if (s.solvedPuzzleIds.isEmpty()) 1 else s.streak,
                solvedPuzzleIds = solved
            )
        }
        SoundFx.play("win", _appState.value.soundEnabled)
        notify("Puzzle solved · +$reward \$CHESS")
    }

    fun sendChatMessage(room: String, text: String) {
        val trimmed = text.trim()
        if (trimmed.isEmpty()) return
        val hhmm = SimpleDateFormat("HH:mm", Locale.getDefault()).format(Date())
        val msg = ChatMessage(
            id = "m-${System.currentTimeMillis()}",
            room = room,
            sender = _appState.value.username,
            senderClass = _appState.value.playerClass,
            text = trimmed,
            time = hhmm,
            isOwn = true
        )
        updateState { it.copy(chatMessages = it.chatMessages + msg) }
        SoundFx.play("tap", _appState.value.soundEnabled)
    }

    fun blockUser(username: String) {
        updateState { s ->
            if (username in s.blockedUsers) s else s.copy(blockedUsers = s.blockedUsers + username)
        }
        notify("Blocked $username")
    }

    fun toggleTournamentRegistration() {
        val nextReg = !_appState.value.tournamentRegistered
        updateState { it.copy(tournamentRegistered = nextReg) }
        SoundFx.play("tap", _appState.value.soundEnabled)
        notify(if (nextReg) "Checked in for Sunday Promotion Cup" else "Removed from Sunday Cup")
    }

    fun selectOrBuyTheme(theme: BoardTheme) {
        val s = _appState.value
        if (theme.id in s.unlockedThemeIds) {
            updateState { it.copy(activeThemeId = theme.id) }
            SoundFx.play("tap", s.soundEnabled)
            notify("Equipped ${theme.name}")
            return
        }
        if (s.balance < theme.cost) {
            notify("Not enough \$CHESS points")
            return
        }
        updateState { cur ->
            cur.copy(
                balance = cur.balance - theme.cost,
                unlockedThemeIds = cur.unlockedThemeIds + theme.id,
                activeThemeId = theme.id
            )
        }
        SoundFx.play("win", s.soundEnabled)
        notify("Unlocked ${theme.name}")
    }

    fun setPieceSet(set: PieceSetId) {
        updateState { it.copy(pieceSet = set) }
        SoundFx.play("tap", _appState.value.soundEnabled)
        notify(if (set == PieceSetId.ELITE_NATIVE) "Equipped EliteChess Native pieces" else "Equipped Classic Vector pieces")
    }

    fun upgradeEmpireTile(tileId: String) {
        val s = _appState.value
        val target = s.empireTiles.find { it.id == tileId } ?: return
        val cost = target.upgradeCost + target.level * 180
        if (s.balance < cost) {
            notify("Need $cost \$CHESS to upgrade")
            return
        }
        updateState { cur ->
            cur.copy(
                balance = cur.balance - cost,
                empireTiles = cur.empireTiles.map {
                    if (it.id == tileId) it.copy(level = it.level + 1) else it
                }
            )
        }
        SoundFx.play("win", s.soundEnabled)
        notify("${target.name} upgraded!")
    }

    fun updateUsername(raw: String) {
        val clean = raw.trim().replace(Regex("[^a-zA-Z0-9_]"), "").take(20)
        if (clean.length < 3) {
            notify("Username must be at least 3 characters")
            return
        }
        updateState { it.copy(username = clean) }
        notify("Updated username to @$clean")
    }

    fun updateAvatarAndUsername(config: AvatarConfig, rawUsername: String) {
        val clean = rawUsername.trim().replace(Regex("[^a-zA-Z0-9_]"), "").take(20)
        val finalName = if (clean.length >= 3) clean else _appState.value.username
        updateState { it.copy(avatarConfig = config, username = finalName) }
        notify("Avatar & profile saved!")
    }

    fun addFriend(friend: FriendEntry) {
        updateState { s ->
            if (s.friends.any { it.username == friend.username }) s
            else s.copy(friends = s.friends + friend)
        }
        notify("Added @${friend.username} as a friend")
    }

    fun removeFriend(username: String) {
        updateState { s ->
            s.copy(friends = s.friends.filterNot { it.username == username })
        }
        notify("Removed @$username")
    }

    fun toggleEquipBadge(badgeId: String) {
        updateState { s ->
            val exists = badgeId in s.equippedBadges
            val next = if (exists) {
                s.equippedBadges - badgeId
            } else {
                (s.equippedBadges + badgeId).takeLast(3)
            }
            s.copy(equippedBadges = next)
        }
    }

    fun toggleSound() {
        updateState { it.copy(soundEnabled = !it.soundEnabled) }
    }

    fun resetAccount() {
        viewModelScope.launch {
            repository.reset()
            _appState.value = AppState()
            notify("Local account data cleared")
        }
    }
}
