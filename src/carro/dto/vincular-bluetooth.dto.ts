// ══════════════════════════════════════════════════════════════════════════════
// 1. SCHEMA PRISMA  (trecho relevante — substitua o model Carro existente)
// ══════════════════════════════════════════════════════════════════════════════

/*
model Carro {
  id              Int              @id @default(autoincrement())
  NM_carro        String
  id_usuario      Int
  id_foto_modelo  Int?

  // ── Dispositivos BLE vinculados ──────────────────────────────────────────
  // No Android o "id" é o endereço MAC; no iOS é o UUID gerado pelo Core BT.
  endereco_GPEDAL String?
  nome_GPEDAL     String?
  endereco_PCHIP  String?
  nome_PCHIP      String?

  fotoModelo      FotoModelo?      @relation(fields: [id_foto_modelo], references: [id])
  usuario         Usuario          @relation(fields: [id_usuario], references: [id])
  fotoCustomizada FotoCustomizada?
}
*/


// ══════════════════════════════════════════════════════════════════════════════
// 2. DTOs
// ══════════════════════════════════════════════════════════════════════════════

// dto/vincular-bluetooth.dto.ts
// ─────────────────────────────
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export type DeviceType = 'G_PEDAL' | 'P_CHIP';

export class VincularBluetoothDto {
  @ApiProperty({ description: 'Endereço/UUID do dispositivo BLE (MAC no Android, UUID no iOS)' })
  @IsString()
  @IsNotEmpty()
  endereco!: string;

  @ApiPropertyOptional({ description: 'Nome anunciado pelo dispositivo' })
  @IsString()
  @IsOptional()
  nome?: string;

  @ApiProperty({
    description: 'Tipo do dispositivo identificado no app',
    enum: ['G_PEDAL', 'P_CHIP'],
  })
  @IsEnum(['G_PEDAL', 'P_CHIP'])
  tipoDispositivo!: DeviceType;
}

export class DesvincularBluetoothDto {
  @ApiProperty({ description: 'Tipo do dispositivo a desvincular', enum: ['G_PEDAL', 'P_CHIP'] })
  @IsEnum(['G_PEDAL', 'P_CHIP'])
  tipoDispositivo!: DeviceType;
}