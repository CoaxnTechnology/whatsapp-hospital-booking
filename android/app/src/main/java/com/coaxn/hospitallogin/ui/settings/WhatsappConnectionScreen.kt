package com.coaxn.hospitallogin.ui.settings

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.coaxn.hospitallogin.network.HospitalDto
import com.coaxn.hospitallogin.ui.common.FullScreenError
import com.coaxn.hospitallogin.ui.common.FullScreenLoading
import com.coaxn.hospitallogin.ui.common.StatusChip
import com.coaxn.hospitallogin.ui.common.UiState

@Composable
fun WhatsappConnectionScreen(viewModel: SettingsViewModel = viewModel()) {
    val profileState by viewModel.profile.collectAsState()

    when (val s = profileState) {
        is UiState.Loading -> FullScreenLoading()
        is UiState.Error -> FullScreenError(s.message, onRetry = viewModel::loadProfile)
        is UiState.Success -> WhatsappConnectionContent(s.data)
    }
}

@Composable
private fun WhatsappConnectionContent(hospital: HospitalDto) {
    val account = hospital.whatsappAccount
    val connected = account?.status == "CONNECTED"

    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        item {
            Column {
                Text("WhatsApp Connection", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                Text(
                    "Status of the WhatsApp number linked to this hospital.",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }

        item {
            SectionCard("Status") {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Text("Connection", color = MaterialTheme.colorScheme.onSurfaceVariant)
                    StatusChip(if (connected) "CONNECTED" else "NOT CONNECTED")
                }
                if (account?.phoneNumber != null) {
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Text("Number", color = MaterialTheme.colorScheme.onSurfaceVariant)
                        Text(account.phoneNumber, fontWeight = FontWeight.SemiBold)
                    }
                }
                if (account?.wabaId != null) {
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Text("WABA ID", color = MaterialTheme.colorScheme.onSurfaceVariant)
                        Text(account.wabaId, fontWeight = FontWeight.SemiBold)
                    }
                }
                if (account?.businessId != null) {
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Text("Business ID", color = MaterialTheme.colorScheme.onSurfaceVariant)
                        Text(account.businessId, fontWeight = FontWeight.SemiBold)
                    }
                }
                if (account?.lastConnectedAt != null) {
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Text("Last connected", color = MaterialTheme.colorScheme.onSurfaceVariant)
                        Text(account.lastConnectedAt.take(10), fontWeight = FontWeight.SemiBold)
                    }
                }
                HorizontalDivider(modifier = Modifier.padding(vertical = 4.dp))
                Text(
                    "To connect or change the Meta WhatsApp Cloud API credentials, use Hospital Settings on the web dashboard.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
    }
}
