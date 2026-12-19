package com.elitechess.app.data

import android.content.Context
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json

private val Context.eliteDataStore by preferencesDataStore(name = "elitechess_store")

class StateRepository(private val context: Context) {
    private val json = Json {
        ignoreUnknownKeys = true
        encodeDefaults = true
    }
    private val stateKey = stringPreferencesKey("app_state_json")

    val stateFlow: Flow<AppState> = context.eliteDataStore.data.map { prefs ->
        val raw = prefs[stateKey]
        if (raw.isNullOrBlank()) {
            AppState()
        } else {
            try {
                json.decodeFromString<AppState>(raw)
            } catch (_: Exception) {
                AppState()
            }
        }
    }

    suspend fun save(state: AppState) {
        context.eliteDataStore.edit { prefs ->
            prefs[stateKey] = json.encodeToString(state)
        }
    }

    suspend fun reset() {
        context.eliteDataStore.edit { prefs ->
            prefs.remove(stateKey)
        }
    }
}
