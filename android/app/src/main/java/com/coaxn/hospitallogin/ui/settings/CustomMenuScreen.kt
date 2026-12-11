package com.coaxn.hospitallogin.ui.settings

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.coaxn.hospitallogin.network.CustomMenuItemDto
import com.coaxn.hospitallogin.ui.common.Validators

@Composable
fun CustomMenuScreen(viewModel: SettingsViewModel = viewModel()) {
    val customMenuItems by viewModel.customMenuItems.collectAsState()
    val actionError by viewModel.actionError.collectAsState()
    val actionSuccess by viewModel.actionSuccess.collectAsState()
    val snackbarHostState = remember { SnackbarHostState() }

    LaunchedEffect(Unit) { viewModel.loadCustomMenuItems() }
    LaunchedEffect(actionSuccess) {
        actionSuccess?.let {
            snackbarHostState.showSnackbar(it)
            viewModel.consumeActionSuccess()
        }
    }

    var newMenuTitle by remember { mutableStateOf("") }
    var newMenuReply by remember { mutableStateOf("") }
    var titleError by remember { mutableStateOf<String?>(null) }
    var replyError by remember { mutableStateOf<String?>(null) }

    Scaffold(
        snackbarHost = {
            SnackbarHost(snackbarHostState) { data ->
                Snackbar(data, containerColor = MaterialTheme.colorScheme.primary, contentColor = MaterialTheme.colorScheme.onPrimary)
            }
        },
    ) { scaffoldPadding ->
    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(scaffoldPadding).padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        item {
            Column {
                Text("Custom Menu Items", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                Text(
                    "Add your own extra WhatsApp menu buttons.",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }

        item {
            actionError?.let { Text(it, color = MaterialTheme.colorScheme.error) }
        }

        if (customMenuItems.isEmpty()) {
            item {
                Text("No custom menu items yet.", color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        } else {
            items(customMenuItems) { item -> CustomMenuRow(item, onDelete = { viewModel.deleteCustomMenuItem(item.id) }) }
        }

        item {
            SectionCard("Add menu item") {
                OutlinedTextField(
                    newMenuTitle,
                    { newMenuTitle = it; titleError = null },
                    label = { Text("Title") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    isError = titleError != null,
                    supportingText = { Text(titleError ?: "${newMenuTitle.length}/24") },
                )
                OutlinedTextField(
                    newMenuReply,
                    { newMenuReply = it; replyError = null },
                    label = { Text("Reply message") },
                    modifier = Modifier.fillMaxWidth(),
                    isError = replyError != null,
                    supportingText = { Text(replyError ?: "${newMenuReply.length}/1000") },
                )
                Button(
                    onClick = {
                        titleError = Validators.lengthRange(newMenuTitle, 1, 24, "Title")
                        replyError = Validators.lengthRange(newMenuReply, 1, 1000, "Reply message")
                        if (titleError == null && replyError == null) {
                            viewModel.addCustomMenuItem(newMenuTitle, newMenuReply)
                            newMenuTitle = ""
                            newMenuReply = ""
                        }
                    },
                    modifier = Modifier.fillMaxWidth(),
                    enabled = newMenuTitle.isNotBlank() && newMenuReply.isNotBlank(),
                ) { Text("Add Menu Item") }
            }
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
