package com.coaxn.hospitallogin.data

import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import com.coaxn.hospitallogin.network.UserDto
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.map

private val Context.dataStore: DataStore<Preferences> by preferencesDataStore(name = "session")

data class Session(
    val token: String,
    val userId: String,
    val name: String,
    val email: String,
    val role: String,
    val hospitalId: String?,
    val hospitalName: String?,
)

/** Persists the mobile JWT + the logged-in user's profile across app restarts. */
class SessionStore(private val context: Context) {
    private object Keys {
        val TOKEN = stringPreferencesKey("token")
        val USER_ID = stringPreferencesKey("user_id")
        val NAME = stringPreferencesKey("name")
        val EMAIL = stringPreferencesKey("email")
        val ROLE = stringPreferencesKey("role")
        val HOSPITAL_ID = stringPreferencesKey("hospital_id")
        val HOSPITAL_NAME = stringPreferencesKey("hospital_name")
    }

    val sessionFlow: Flow<Session?> = context.dataStore.data.map { prefs ->
        val token = prefs[Keys.TOKEN] ?: return@map null
        Session(
            token = token,
            userId = prefs[Keys.USER_ID] ?: return@map null,
            name = prefs[Keys.NAME] ?: "",
            email = prefs[Keys.EMAIL] ?: "",
            role = prefs[Keys.ROLE] ?: "",
            hospitalId = prefs[Keys.HOSPITAL_ID],
            hospitalName = prefs[Keys.HOSPITAL_NAME],
        )
    }

    suspend fun currentToken(): String? = context.dataStore.data.map { it[Keys.TOKEN] }.first()

    suspend fun save(token: String, user: UserDto) {
        context.dataStore.edit { prefs ->
            prefs[Keys.TOKEN] = token
            prefs[Keys.USER_ID] = user.id
            prefs[Keys.NAME] = user.name
            prefs[Keys.EMAIL] = user.email
            prefs[Keys.ROLE] = user.role
            user.hospitalId?.let { prefs[Keys.HOSPITAL_ID] = it }
            user.hospitalName?.let { prefs[Keys.HOSPITAL_NAME] = it }
        }
    }

    suspend fun clear() {
        context.dataStore.edit { it.clear() }
    }

    companion object {
        @Volatile private var instance: SessionStore? = null
        fun get(context: Context): SessionStore =
            instance ?: synchronized(this) {
                instance ?: SessionStore(context.applicationContext).also { instance = it }
            }
    }
}
