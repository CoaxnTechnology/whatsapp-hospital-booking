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
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.LocalHospital
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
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
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import coil.compose.AsyncImage
import com.coaxn.hospitallogin.network.CustomMenuItemDto
import com.coaxn.hospitallogin.network.HospitalDto
import com.coaxn.hospitallogin.network.MessageTemplateDto
import com.coaxn.hospitallogin.network.absoluteUrl
import com.coaxn.hospitallogin.ui.common.FullScreenError
import com.coaxn.hospitallogin.ui.common.FullScreenLoading
import com.coaxn.hospitallogin.ui.common.UiState
import com.coaxn.hospitallogin.ui.theme.BrandBlue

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
private fun SectionCard(title: String, content: @Composable () -> Unit) {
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

@Composable
private fun SettingsContent(
    hospital: HospitalDto,
    templates: List<MessageTemplateDto>,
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

        item {
            SectionCard("Message Templates") {
                if (templates.isEmpty()) {
                    Text("Loading templates…", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                } else {
                    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        templates.forEach { template ->
                            TemplateRow(
                                template = template,
                                onSave = { viewModel.saveTemplate(template.key, it) },
                                onReset = { viewModel.resetTemplate(template.key) },
                            )
                        }
                    }
                }
            }
        }

        item {
            SectionCard("Custom WhatsApp Menu") {
                if (customMenuItems.isEmpty()) {
                    Text("No custom menu items yet.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                } else {
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        customMenuItems.forEach { item -> CustomMenuRow(item, onDelete = { viewModel.deleteCustomMenuItem(item.id) }) }
                    }
                }

                HorizontalDivider(modifier = Modifier.padding(vertical = 4.dp))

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
private fun TemplateRow(template: MessageTemplateDto, onSave: (String) -> Unit, onReset: () -> Unit) {
    var text by remember(template.key, template.body) { mutableStateOf(template.body) }
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f)),
    ) {
        Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                Text(template.label, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold, modifier = Modifier.weight(1f))
                if (template.isCustomized) {
                    Text("Customized", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.primary)
                }
            }
            if (template.variables.isNotEmpty()) {
                Text(
                    "Variables: ${template.variables.joinToString(", ") { "{{$it}}" }}",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            OutlinedTextField(text, { text = it }, modifier = Modifier.fillMaxWidth())
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Button(onClick = { onSave(text) }) { Text("Save") }
                OutlinedButton(onClick = onReset) { Text("Reset to default") }
            }
        }
    }
}

@Composable
private fun CustomMenuRow(item: CustomMenuItemDto, onDelete: () -> Unit) {
    Card(modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(12.dp)) {
        Row(Modifier.padding(12.dp).fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text(item.title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
                Text(item.replyMessage, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
            IconButton(onClick = onDelete) {
                Icon(Icons.Filled.Delete, contentDescription = "Remove")
            }
        }
    }
}
