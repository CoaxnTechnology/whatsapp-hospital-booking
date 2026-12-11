package com.coaxn.hospitallogin.ui.settings

import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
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
import androidx.compose.material.icons.automirrored.filled.Message
import androidx.compose.material.icons.filled.ChevronRight
import androidx.compose.material.icons.filled.ListAlt
import androidx.compose.material.icons.filled.LocalHospital
import androidx.compose.material.icons.filled.Chat
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import coil.compose.AsyncImage
import com.coaxn.hospitallogin.network.HospitalDto
import com.coaxn.hospitallogin.network.absoluteUrl
import com.coaxn.hospitallogin.ui.common.FullScreenError
import com.coaxn.hospitallogin.ui.common.FullScreenLoading
import com.coaxn.hospitallogin.ui.common.StatusChip
import com.coaxn.hospitallogin.ui.common.UiState
import com.coaxn.hospitallogin.ui.common.Validators
import com.coaxn.hospitallogin.ui.theme.BrandBlue
import java.text.SimpleDateFormat
import java.util.Locale

@Composable
fun SettingsScreen(
    onOpenWhatsapp: () -> Unit,
    onOpenTemplates: () -> Unit,
    onOpenCustomMenu: () -> Unit,
    viewModel: SettingsViewModel = viewModel(),
) {
    val profileState by viewModel.profile.collectAsState()
    val actionError by viewModel.actionError.collectAsState()
    val actionSuccess by viewModel.actionSuccess.collectAsState()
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
                is UiState.Success -> SettingsContent(s.data, actionError, viewModel, onOpenWhatsapp, onOpenTemplates, onOpenCustomMenu)
            }
        }
    }
}

@Composable
internal fun SectionCard(title: String, content: @Composable () -> Unit) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
    ) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Text(title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
            content()
        }
    }
}

private fun memberSinceLabel(iso: String): String = try {
    val parser = SimpleDateFormat("yyyy-MM-dd", Locale.US)
    parser.timeZone = java.util.TimeZone.getTimeZone("UTC")
    val date = parser.parse(iso.take(10))
    SimpleDateFormat("MMM yyyy", Locale.US).format(date!!)
} catch (e: Exception) {
    iso.take(10)
}

@Composable
private fun SettingsContent(
    hospital: HospitalDto,
    actionError: String?,
    viewModel: SettingsViewModel,
    onOpenWhatsapp: () -> Unit,
    onOpenTemplates: () -> Unit,
    onOpenCustomMenu: () -> Unit,
) {
    val logoPicker = rememberLauncherForActivityResult(ActivityResultContracts.GetContent()) { uri ->
        if (uri != null) viewModel.uploadLogo(uri)
    }

    var name by remember(hospital.id) { mutableStateOf(hospital.name) }
    var address by remember(hospital.id) { mutableStateOf(hospital.address ?: "") }
    var contactPerson by remember(hospital.id) { mutableStateOf(hospital.contactPerson ?: "") }
    var email by remember(hospital.id) { mutableStateOf(hospital.email ?: "") }
    var phone by remember(hospital.id) { mutableStateOf(hospital.phone ?: "") }
    var timezone by remember(hospital.id) { mutableStateOf(hospital.timezone) }
    var nameError by remember(hospital.id) { mutableStateOf<String?>(null) }
    var emailError by remember(hospital.id) { mutableStateOf<String?>(null) }
    var phoneError by remember(hospital.id) { mutableStateOf<String?>(null) }

    val connected = hospital.whatsappAccount?.status == "CONNECTED"

    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        item {
            Column {
                Text("Hospital Settings", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                Text(
                    "Manage your hospital's profile and integrations.",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }

        item {
            if (actionError != null) {
                Text(actionError, color = MaterialTheme.colorScheme.error)
            }
        }

        item {
            SectionCard("Logo") {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                    Box(
                        modifier = Modifier.size(72.dp).clip(CircleShape).background(MaterialTheme.colorScheme.surfaceVariant),
                        contentAlignment = Alignment.Center,
                    ) {
                        val logo = absoluteUrl(hospital.logoUrl)
                        if (logo != null) {
                            AsyncImage(
                                model = logo,
                                contentDescription = "Hospital logo",
                                modifier = Modifier.size(72.dp).clip(CircleShape),
                                contentScale = ContentScale.Crop,
                            )
                        } else {
                            Icon(Icons.Filled.LocalHospital, contentDescription = null, tint = BrandBlue, modifier = Modifier.size(32.dp))
                        }
                    }
                    Column {
                        Button(onClick = { logoPicker.launch("image/*") }) { Text("Upload Logo") }
                        if (hospital.logoUrl != null) {
                            OutlinedButton(onClick = viewModel::removeLogo, modifier = Modifier.padding(top = 8.dp)) { Text("Remove") }
                        }
                    }
                }
            }
        }

        item {
            SectionCard("Hospital Profile") {
                OutlinedTextField(
                    name,
                    { name = it; nameError = null },
                    label = { Text("Name") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    isError = nameError != null,
                    supportingText = { nameError?.let { Text(it) } },
                )
                OutlinedTextField(address, { address = it }, label = { Text("Address") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
                OutlinedTextField(contactPerson, { contactPerson = it }, label = { Text("Contact person") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
                OutlinedTextField(
                    email,
                    { email = it; emailError = null },
                    label = { Text("Email") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    isError = emailError != null,
                    supportingText = { emailError?.let { Text(it) } },
                )
                OutlinedTextField(
                    phone,
                    { phone = it; phoneError = null },
                    label = { Text("Phone") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    isError = phoneError != null,
                    supportingText = { phoneError?.let { Text(it) } },
                )
                OutlinedTextField(timezone, { timezone = it }, label = { Text("Timezone") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
                Button(
                    onClick = {
                        nameError = Validators.required(name, "Name")
                        emailError = Validators.email(email, required = false)
                        phoneError = Validators.phone(phone, "Phone", required = false)
                        if (nameError == null && emailError == null && phoneError == null) {
                            viewModel.updateProfile(
                                name, address.ifBlank { null }, contactPerson.ifBlank { null },
                                email.ifBlank { null }, phone.ifBlank { null }, timezone,
                            )
                        }
                    },
                    modifier = Modifier.fillMaxWidth(),
                ) { Text("Save Profile") }
            }
        }

        item {
            SectionCard("Account overview") {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Text("Status", color = MaterialTheme.colorScheme.onSurfaceVariant, style = MaterialTheme.typography.bodyMedium)
                    StatusChip(hospital.status)
                }
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Text("Subscription", color = MaterialTheme.colorScheme.onSurfaceVariant, style = MaterialTheme.typography.bodyMedium)
                    StatusChip(hospital.subscriptionStatus)
                }
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Text("Member since", color = MaterialTheme.colorScheme.onSurfaceVariant, style = MaterialTheme.typography.bodyMedium)
                    Text(memberSinceLabel(hospital.createdAt), fontWeight = FontWeight.SemiBold)
                }
            }
        }

        item {
            SettingsNavRow(
                icon = Icons.Filled.Chat,
                iconTint = if (connected) Color(0xFF059669) else MaterialTheme.colorScheme.onSurfaceVariant,
                iconBackground = if (connected) Color(0xFFD1FAE5) else MaterialTheme.colorScheme.surfaceVariant,
                title = "WhatsApp Connection",
                subtitle = if (connected) "Connected · ${hospital.whatsappAccount?.phoneNumber}" else "Not connected yet",
                onClick = onOpenWhatsapp,
            )
        }

        item {
            SettingsNavRow(
                icon = Icons.AutoMirrored.Filled.Message,
                iconTint = Color(0xFF2563EB),
                iconBackground = Color(0xFFDBEAFE),
                title = "Message Wording",
                subtitle = "Customize what the WhatsApp bot says to patients",
                onClick = onOpenTemplates,
            )
        }

        item {
            SettingsNavRow(
                icon = Icons.Filled.ListAlt,
                iconTint = Color(0xFF7C3AED),
                iconBackground = Color(0xFFEDE9FE),
                title = "Custom Menu Items",
                subtitle = "Add your own extra WhatsApp menu buttons",
                onClick = onOpenCustomMenu,
            )
        }
    }
}

@Composable
private fun SettingsNavRow(
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    iconTint: Color,
    iconBackground: Color,
    title: String,
    subtitle: String,
    onClick: () -> Unit,
) {
    Card(
        onClick = onClick,
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
    ) {
        Row(
            modifier = Modifier.padding(16.dp).fillMaxWidth(),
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
                Text(title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
                Text(subtitle, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant, maxLines = 1)
            }
            Icon(
                Icons.Filled.ChevronRight,
                contentDescription = null,
                tint = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
    }
}
