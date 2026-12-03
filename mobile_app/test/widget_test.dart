import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:remote_board_app/data/models/board_data.dart';
import 'package:remote_board_app/data/models/store_summary.dart';
import 'package:remote_board_app/ui/core/app_theme.dart';
import 'package:remote_board_app/ui/features/auth/role_login_view.dart';
import 'package:remote_board_app/ui/features/store_owner/views/tv_qr_scanner_view.dart';

void main() {
  test('BoardData serializa y deserializa promos y medios de pago', () {
    final board = BoardData.fromJson({
      'storeSlug': 'panaderia-demo',
      'storeType': 'comercio',
      'nombreComercio': 'Panadería Demo',
      'planStatus': 'active',
      'rotationSeconds': 20,
      'promociones': [
        {
          'id': 'p1',
          'tag': 'CYBER WEEK',
          'titulo': '2x1 Facturas',
          'subtitulo': 'Solo hoy',
          'precio': r'$ 180',
          'precioAnterior': r'$ 250',
          'nota': 'Hasta agotar stock',
          'tema': 'cyberweek',
          'modelo': 'urgencia',
          'animacionNivel': 5,
          'active': true,
        },
      ],
      'mediosPago': {
        'enabled': true,
        'destacarMercadoPago': true,
        'metodos': {'mercadoPago': true, 'debito': true},
      },
      'quinielaVespertina': {
        'fecha': '02/12/26',
        'numeros': ['1234', '5678'],
      },
      'cincoDeOro': {
        'fecha': '01/12/26',
        'numerosOro': ['05', '12', '23', '34', '45'],
        'bolillaExtra': '19',
        'pozoOro': r'$ 20.000.000',
      },
    });

    expect(board.storeSlug, 'panaderia-demo');
    expect(board.isKiosko, isFalse);
    expect(board.promociones.length, 1);
    expect(board.promociones.first.tema, 'cyberweek');
    expect(board.promociones.first.animacionNivel, 5);
    expect(board.mediosPago.enabled, isTrue);
    expect(board.mediosPago.metodos['mercadoPago'], isTrue);
    expect(board.quinielaVespertina.hasNumbers, isTrue);
    expect(board.cincoDeOro.numerosOro.length, 5);
  });

  test('StoreSummary detecta cuenta suspendida', () {
    final summary = StoreSummary.fromJson({
      'slug': 'local-test',
      'storeType': 'comercio',
      'nombreComercio': 'Local Test',
      'planStatus': 'suspended',
    });

    expect(summary.isSuspended, isTrue);
  });

  testWidgets('RoleLoginView muestra pestañas Mi Comercio y SuperAdmin',
      (tester) async {
    await tester.pumpWidget(
      MaterialApp(
        theme: AppTheme.buildDarkTheme(),
        home: RoleLoginView(
          initialBaseUrl: 'https://remote-board-xf6p.onrender.com',
          initialSlug: '',
          onSuperAdminAuthenticated: (_, _) async {},
          onStoreOwnerAuthenticated: (_, _, _) async {},
        ),
      ),
    );

    expect(find.text('REMOTE BOARD'), findsOneWidget);
    expect(find.text('Mi Comercio'), findsOneWidget);
    expect(find.text('SuperAdmin'), findsOneWidget);
  });

  test('extractTvIdFromQr extrae tvId de URL y de código directo', () {
    expect(
      extractTvIdFromQr('https://remote-board-xf6p.onrender.com/pair?tv=ab12cd'),
      'AB12CD',
    );
    expect(extractTvIdFromQr('tv9988'), 'TV9988');
    expect(extractTvIdFromQr(''), isNull);
  });
}
