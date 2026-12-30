// Isolated diagnostics: synthetic payloads, no network, no platform keychain.
import 'dart:convert';
import 'dart:io';

import 'package:drift/native.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';
import 'package:mocktail/mocktail.dart';
import 'package:oxicloud/app_router.dart';
import 'package:oxicloud/core/auth/secure_storage.dart';
import 'package:oxicloud/core/database/app_database.dart';
import 'package:oxicloud/core/network/connectivity_service.dart';
import 'package:oxicloud/core/sync/sync_engine.dart';
import 'package:oxicloud/core/sync/sync_models.dart';
import 'package:oxicloud/data/datasources/remote/chunked_upload_datasource.dart';
import 'package:oxicloud/data/dtos/auth/auth_dtos.dart';
import 'package:oxicloud/data/dtos/shares/share_dtos.dart';
import 'package:oxicloud/domain/repositories/favorites_repository.dart';
import 'package:oxicloud/domain/repositories/file_repository.dart';
import 'package:oxicloud/domain/repositories/folder_repository.dart';
import 'package:oxicloud/domain/repositories/trash_repository.dart';
import 'package:oxicloud/providers.dart';

class _Storage extends Mock implements SecureStorage {}

class _Network extends Mock implements ConnectivityService {}

class _Files extends Mock implements FileRepository {}

class _Folders extends Mock implements FolderRepository {}

class _Stars extends Mock implements FavoritesRepository {}

class _Trash extends Mock implements TrashRepository {}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  final results = <String, int>{};
  void check(String id, bool ok) {
    results[id] = ok ? 0 : 1;
    stdout.writeln('$id ${ok ? 'PASS' : 'FAIL'}');
  }

  void decode(String id, bool Function() parse) {
    try {
      check(id, parse());
    } on TypeError {
      check(id, false);
    }
  }

  test('measure current client behavior', () async {
    decode(
      'R01_uploadTtl',
      () =>
          UploadSession.fromJson({
            'upload_id': 'fixture',
            'chunk_size': 5242880,
            'total_chunks': 3,
            'expires_at': 86400,
          }).uploadId ==
          'fixture',
    );
    decode(
      'R02_share',
      () =>
          ShareResponseDto.fromJson({
            'id': 's',
            'item_id': 'f',
            'item_type': 'file',
            'token': 'fixture',
            'url': 'https://drive.example.invalid/s/fixture',
            'has_password': false,
            'created_at': '2026-12-29T00:00:00Z',
            'created_by': 'u',
            'access_count': 0,
            'download_count': 0,
            'max_downloads': null,
          }).id ==
          's',
    );
    decode(
      'R03_nestedUser',
      () =>
          AuthResponseDto.fromJson({
            'user': {
              'full': {
                'user': {
                  'id': 'u',
                  'email': 'u@example.invalid',
                  'role': 'user',
                  'is_external': false,
                },
                'active': true,
                'created_at': '2026-12-29T00:00:00Z',
                'updated_at': '2026-12-29T00:00:00Z',
                'storage_quota_bytes': 100,
                'storage_used_bytes': 0,
                'has_password': false,
                'sso_pending': false,
                'opaque_registered': false,
                'opaque_migrated': false,
              },
              'ui_preferences': {},
              'notify_on_share': false,
              'is_dpop_bound': false,
              'force_password_change': false,
              'can_edit_image': false,
              'is_upgradable': false,
            },
            'access_token': 'fixture',
            'refresh_token': 'fixture',
            'expires_in': 60,
            'token_type': 'Bearer',
          }).user.id ==
          'u',
    );
    final db = AppDatabase(NativeDatabase.memory());
    addTearDown(db.close);
    final network = _Network();
    when(() => network.isOnline).thenReturn(false);
    when(
      () => network.onConnectivityChanged,
    ).thenAnswer((_) => const Stream.empty());
    final engine = SyncEngine(
      db: db,
      connectivity: network,
      fileRepo: _Files(),
      folderRepo: _Folders(),
      favoritesRepo: _Stars(),
      trashRepo: _Trash(),
    );
    addTearDown(engine.dispose);
    await engine.enqueue(
      SyncTask(
        id: 'q1',
        operation: SyncOperation.rename,
        entityType: 'file',
        entityId: 'f1',
        payload: const {'new_name': 'renamed'},
        createdAt: DateTime.utc(2026),
      ),
    );
    final row = (await db.getPendingSyncOps()).single;
    try {
      check('R04_queueJson', jsonDecode(row.payload)['new_name'] == 'renamed');
    } on FormatException {
      check('R04_queueJson', false);
    }
    await db.updateSyncOpStatus(row.id, 'inProgress');
    await db.incrementSyncOpRetry(row.id);
    check(
      'R05_retryVisible',
      (await db.getPendingSyncOps()).any((op) => op.id == row.id),
    );
    await db.updateSyncOpStatus(row.id, 'failed');
    check('R06_terminalExcluded', (await db.getPendingSyncOps()).isEmpty);

    final storage = _Storage();
    when(storage.getAccessToken).thenAnswer((_) async => null);
    final container = ProviderContainer(
      overrides: [secureStorageProvider.overrideWithValue(storage)],
    );
    addTearDown(container.dispose);
    final router = container.read(routerProvider);
    addTearDown(router.dispose);
    final config = router.configuration;
    final routes = config.routes.cast<GoRoute>();
    var matched = 0;
    for (final route in routes) {
      final path = route.path.replaceAll(RegExp(r':\w+'), 'fixture');
      final match = config.findMatch(Uri.parse(path));
      if (!match.isError && match.last.route == route) matched++;
    }
    stdout.writeln(
      'GoRouter matched $matched/${routes.length} route templates',
    );
    check('R07_routeMatch', routes.length >= 16 && matched == routes.length);
    File('runtime-results.json').writeAsStringSync(jsonEncode(results));
  });
}
