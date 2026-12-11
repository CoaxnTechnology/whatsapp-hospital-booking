package com.coaxn.hospitallogin.ui.settings

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Business
import androidx.compose.material.icons.filled.Cancel
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Chat
import androidx.compose.material.icons.filled.Fingerprint
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.LinkOff
import androidx.compose.material.icons.filled.Phone
import androidx.compose.material.icons.filled.PhoneAndroid
import androidx.compose.material.icons.filled.Schedule
import androidx.compose.material.icons.filled.Visibility
import androidx.compose.material.icons.filled.VisibilityOff
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Snackbar
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.coaxn.hospitallogin.network.HospitalDto
import com.coaxn.hospitallogin.ui.common.FullScreenError
import com.coaxn.hospitallogin.ui.common.FullScreenLoading
import com.coaxn.hospitallogin.ui.common.UiState
import com.coaxn.hospitallogin.ui.common.Validators

private val ConnectedColor = Color(0xFF059669)
private val ConnectedColorBg = Color(0xFFD1FAE5)
private val DisconnectedColor = Color(0xFF64748B)
private val DisconnectedColorBg = Color(0xFFE2E8F0)

@Composable
fun WhatsappConnectionScreen(viewModel: SettingsViewModel = viewModel()) {
    val profileState by viewModel.profile.collectAsState()
    val actionError by viewModel.actionError.collectAsState()
    val actionSuccess by viewModel.actionSuccess.collectAsState()
    val pending by viewModel.whatsappActionPending.collectAsState()
    val snackbarHostState = remember { SnackbarHostState() }

    LaunchedEffect(actionSuccess) {
        actionSuccess?.let {
            snackbarHostState.showSnackbar(it)
            viewModel.consumeActionSuccess()
        }
    }

    Scaffold(
        snackbarHost = {
            SnackbarHost(snackbarHostState) { data ->
                Snackbar(data, containerColor = MaterialTheme.colorScheme.primary, contentColor = MaterialTheme.colorScheme.onPrimary)
            }
        },
    ) { padding ->
        Box(Modifier.padding(padding)) {
            when (val s = profileState) {
                is UiState.Loading -> FullScreenLoading()
                is UiState.Error -> FullScreenError(s.message, onRetry = viewModel::loadProfile)
                is UiState.Success -> WhatsappConnectionContent(s.data, actionError, pending, viewModel)
            }
        }
    }
}

@Composable
private fun WhatsappConnectionContent(
    hospital: HospitalDto,
    actionError: String?,
    pending: Boolean,
    viewModel: SettingsViewModel,
) {
    val account = hospital.whatsappAccount
    val connected = account?.status == "CONNECTED"
    val accentColor = if (connected) ConnectedColor else DisconnectedColor
    val accentColorBg = if (connected) ConnectedColorBg else DisconnectedColorBg

    var wabaId by remember(account?.wabaId) { mutableStateOf(account?.wabaId ?: "") }
    var phoneNumberId by remember(account?.phoneNumberId) { mutableStateOf(account?.phoneNumberId ?: "") }
    var businessId by remember(account?.businessId) { mutableStateOf(account?.businessId ?: "") }
    var phoneNumber by remember(account?.phoneNumber) { mutableStateOf(account?.phoneNumber ?: "") }
    var accessToken by remember(account?.status, account?.lastConnectedAt) { mutableStateOf("") }
    var tokenVisible by remember { mutableStateOf(false) }
    var phoneNumberError by remember(account?.phoneNumber) { mutableStateOf<String?>(null) }

    val formValid = wabaId.isNotBlank() && phoneNumberId.isNotBlank() && businessId.isNotBlank() &&
        phoneNumber.isNotBlank() && accessToken.isNotBlank()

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
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(20.dp),
                elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
            ) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(
                            Brush.linearGradient(
                                colors = listOf(accentColorBg.copy(alpha = 0.7f), Color.Transparent),
                                start = Offset(0f, 0f),
                                end = Offset(600f, 300f),
                            ),
                        )
                        .padding(20.dp),
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                        Box(
                            modifier = Modifier.size(56.dp).clip(CircleShape).background(accentColor),
                            contentAlignment = Alignment.Center,
                        ) {
                            Icon(Icons.Filled.Chat, contentDescription = null, tint = Color.White, modifier = Modifier.size(28.dp))
                        }
                        Column(Modifier.weight(1f)) {
                            Text(
                                if (connected) "Connected" else "Not Connected",
                                style = MaterialTheme.typography.titleLarge,
                                fontWeight = FontWeight.Bold,
                                color = accentColor,
                            )
                            Text(
                                account?.phoneNumber ?: "No WhatsApp number linked yet",
                                style = MaterialTheme.typography.bodyMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                        Icon(
                            if (connected) Icons.Filled.CheckCircle else Icons.Filled.Cancel,
                            contentDescription = null,
                            tint = accentColor,
                            modifier = Modifier.size(28.dp),
                        )
                    }
                }
            }
        }

        if (account != null && (account.wabaId != null || account.businessId != null || account.lastConnectedAt != null)) {
            item {
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(20.dp),
                    elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
                ) {
                    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                        Text("Connection details", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                        if (account.wabaId != null) {
                            DetailRow(Icons.Filled.Fingerprint, Color(0xFF7C3AED), Color(0xFFEDE9FE), "WABA ID", account.wabaId)
                        }
                        if (account.businessId != null) {
                            DetailRow(Icons.Filled.Business, Color(0xFF2563EB), Color(0xFFDBEAFE), "Business ID", account.businessId)
                        }
                        if (account.lastConnectedAt != null) {
                            DetailRow(Icons.Filled.Schedule, Color(0xFFB45309), Color(0xFFFEF3C7), "Last connected", account.lastConnectedAt.take(10))
                        }
                    }
                }
            }
        }

        item {
            SectionCard(if (connected) "Update connection" else "Connect Meta WhatsApp Cloud API") {
                actionError?.let { Text(it, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall) }

                OutlinedTextField(
                    wabaId, { wabaId = it },
                    label = { Text("WhatsApp Business Account ID") },
                    leadingIcon = { Icon(Icons.Filled.Fingerprint, contentDescription = null) },
                    modifier = Modifier.fillMaxWidth(), singleLine = true,
                )
                OutlinedTextField(
                    phoneNumberId, { phoneNumberId = it },
                    label = { Text("Phone Number ID") },
                    leadingIcon = { Icon(Icons.Filled.PhoneAndroid, contentDescription = null) },
                    modifier = Modifier.fillMaxWidth(), singleLine = true,
                )
                OutlinedTextField(
                    businessId, { businessId = it },
                    label = { Text("Business ID") },
                    leadingIcon = { Icon(Icons.Filled.Business, contentDescription = null) },
                    modifier = Modifier.fillMaxWidth(), singleLine = true,
                )
                OutlinedTextField(
                    phoneNumber, { phoneNumber = it; phoneNumberError = null },
                    label = { Text("Phone number") },
                    leadingIcon = { Icon(Icons.Filled.Phone, contentDescription = null) },
                    modifier = Modifier.fillMaxWidth(), singleLine = true,
                    isError = phoneNumberError != null,
                    supportingText = { phoneNumberError?.let { Text(it) } },
                )
                OutlinedTextField(
                    accessToken, { accessToken = it },
                    label = { Text("Access token") },
                    placeholder = { if (connected) Text("Leave as-is or paste a new token") },
                    visualTransformation = if (tokenVisible) VisualTransformation.None else PasswordVisualTransformation(),
                    trailingIcon = {
                        IconButton(onClick = { tokenVisible = !tokenVisible }) {
                            Icon(
                                if (tokenVisible) Icons.Filled.VisibilityOff else Icons.Filled.Visibility,
                                contentDescription = if (tokenVisible) "Hide token" else "Show token",
                            )
                        }
                    },
                    modifier = Modifier.fillMaxWidth(), singleLine = true,
                )

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(
                        onClick = {
                            phoneNumberError = Validators.phone(phoneNumber, "Phone number")
                            if (phoneNumberError == null) {
                                viewModel.connectWhatsapp(wabaId, phoneNumberId, businessId, phoneNumber, accessToken)
                            }
                        },
                        enabled = formValid && !pending,
                        modifier = Modifier.weight(1f),
                    ) {
                        if (pending) {
                            CircularProgressIndicator(modifier = Modifier.size(18.dp), strokeWidth = 2.dp, color = MaterialTheme.colorScheme.onPrimary)
                        } else {
                            Text(if (connected) "Update connection" else "Connect")
                        }
                    }
                    if (connected) {
                        OutlinedButton(
                            onClick = viewModel::disconnectWhatsapp,
                            enabled = !pending,
                        ) {
                            Icon(Icons.Filled.LinkOff, contentDescription = null, modifier = Modifier.size(18.dp))
                            Text(" Disconnect")
                        }
                    }
                }
            }
        }

        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = Color(0xFFEFF6FF)),
            ) {
                Row(
                    modifier = Modifier.padding(14.dp),
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Icon(Icons.Filled.Info, contentDescription = null, tint = Color(0xFF2563EB), modifier = Modifier.size(20.dp))
                    Text(
                        "Credentials are encrypted and never shown again after saving — paste the access token fresh each time you update the connection.",
                        style = MaterialTheme.typography.bodySmall,
                        color = Color(0xFF1E3A8A),
                    )
                }
            }
        }
    }
}

@Composable
private fun DetailRow(icon: ImageVector, iconTint: Color, iconBackground: Color, label: String, value: String) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Box(
            modifier = Modifier.size(36.dp).clip(CircleShape).background(iconBackground),
            contentAlignment = Alignment.Center,
        ) {
            Icon(icon, contentDescription = null, tint = iconTint, modifier = Modifier.size(18.dp))
        }
        Column(Modifier.weight(1f)) {
            Text(label, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            Text(value, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.SemiBold)
        }
    }
}
