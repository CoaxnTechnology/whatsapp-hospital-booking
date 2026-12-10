package com.coaxn.hospitallogin.ui.settings

import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.IconButton
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Delete
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.coaxn.hospitallogin.network.CustomMenuItemDto
import com.coaxn.hospitallogin.network.HospitalDto
import com.coaxn.hospitallogin.ui.common.FullScreenError
import com.coaxn.hospitallogin.ui.common.FullScreenLoading
import com.coaxn.hospitallogin.ui.common.UiState

@Composable
fun SettingsScreen(viewModel: SettingsViewModel = viewModel()) {
    val profileState by viewModel.profile.collectAsState()
    val templates by viewModel.templates.collectAsState()
    val customMenuItems by viewModel.customMenuItems.collectAsState()
    val actionError by viewModel.actionError.collectAsState()

    when (val s = profileState) {
        is UiState.Loading -> FullScreenLoading()
        is UiState.Error -> FullScreenError(s.message, onRetry = viewModel::loadProfile)
        is UiState.Success -> SettingsContent(s.data, templates, customMenuItems, actionError, viewModel)
    }
}

@Composable
private fun SettingsContent(
    hospital: HospitalDto,
    templates: Map<String, String>,
    customMenuItems: List<CustomMenuItemDto>,
    actionError: String?,
    viewModel: SettingsViewModel,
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

    var newMenuTitle by remember { mutableStateOf("") }
    var newMenuReply by remember { mutableStateOf("") }

    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        item { Text("Hospital Profile", style = MaterialTheme.typography.titleLarge) }

        item {
            if (actionError != null) {
                Text(actionError, color = MaterialTheme.colorScheme.error)
            }
        }

        item {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(name, { name = it }, label = { Text("Name") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
                OutlinedTextField(address, { address = it }, label = { Text("Address") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
                OutlinedTextField(contactPerson, { contactPerson = it }, label = { Text("Contact person") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
                OutlinedTextField(email, { email = it }, label = { Text("Email") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
                OutlinedTextField(phone, { phone = it }, label = { Text("Phone") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
                OutlinedTextField(timezone, { timezone = it }, label = { Text("Timezone") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
                Button(
                    onClick = {
                        viewModel.updateProfile(
                            name, address.ifBlank { null }, contactPerson.ifBlank { null },
                            email.ifBlank { null }, phone.ifBlank { null }, timezone,
                        )
                    },
                    modifier = Modifier.fillMaxWidth(),
                ) { Text("Save Profile") }
            }
        }

        item { HorizontalDivider() }

        item {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("Logo", style = MaterialTheme.typography.titleMedium)
                Text(hospital.logoUrl ?: "No logo set", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(onClick = { logoPicker.launch("image/*") }) { Text("Upload Logo") }
                    if (hospital.logoUrl != null) {
                        OutlinedButton(onClick = viewModel::removeLogo) { Text("Remove") }
                    }
                }
            }
        }

        item { HorizontalDivider() }

        item { Text("Message Templates", style = MaterialTheme.typography.titleMedium) }

        items(templates.entries.toList()) { (key, body) ->
            TemplateRow(key = key, body = body, onSave = { viewModel.saveTemplate(key, it) }, onReset = { viewModel.resetTemplate(key) })
        }

        item { HorizontalDivider() }

        item { Text("Custom WhatsApp Menu", style = MaterialTheme.typography.titleMedium) }

        items(customMenuItems) { item ->
            Card(modifier = Modifier.fillMaxWidth()) {
                Row(Modifier.padding(12.dp), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = androidx.compose.ui.Alignment.CenterVertically) {
                    Column(Modifier.fillMaxWidth(0.85f)) {
                        Text(item.title, style = MaterialTheme.typography.titleSmall)
                        Text(item.replyMessage, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                    IconButton(onClick = { viewModel.deleteCustomMenuItem(item.id) }) {
                        Icon(Icons.Filled.Delete, contentDescription = "Remove")
                    }
                }
            }
        }

        item {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(newMenuTitle, { newMenuTitle = it }, label = { Text("New menu item title") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
                OutlinedTextField(newMenuReply, { newMenuReply = it }, label = { Text("Reply message") }, modifier = Modifier.fillMaxWidth())
                Button(
                    onClick = {
                        if (newMenuTitle.isNotBlank() && newMenuReply.isNotBlank()) {
                            viewModel.addCustomMenuItem(newMenuTitle, newMenuReply)
                            newMenuTitle = ""
                            newMenuReply = ""
                        }
                    },
                    modifier = Modifier.fillMaxWidth(),
                ) { Text("Add Menu Item") }
            }
        }
    }
}

@Composable
private fun TemplateRow(key: String, body: String, onSave: (String) -> Unit, onReset: () -> Unit) {
    var text by remember(key, body) { mutableStateOf(body) }
    Card(modifier = Modifier.fillMaxWidth()) {
        Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(key, style = MaterialTheme.typography.titleSmall)
            OutlinedTextField(text, { text = it }, modifier = Modifier.fillMaxWidth())
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Button(onClick = { onSave(text) }) { Text("Save") }
                OutlinedButton(onClick = onReset) { Text("Reset to default") }
            }
        }
    }
}
