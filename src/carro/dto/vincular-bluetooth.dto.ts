import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class VincularBluetoothDto {
  @ApiProperty({
    description: 'ID/endereco do dispositivo Bluetooth (device.id)',
    example: 'AA:BB:CC:DD:EE:FF',
  })
  @IsString()
  @IsNotEmpty()
  endereco!: string;

  @ApiPropertyOptional({
    description: 'Nome do dispositivo Bluetooth (device.name)',
    example: 'Tork Device',
  })
  @IsOptional()
  @IsString()
  nome?: string;
}
