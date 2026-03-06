import { PrismaClient } from '../src/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import 'dotenv/config';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL ,
});
 
const prisma = new PrismaClient({
    adapter,
});

async function main() {
  console.log('🌱 Iniciando seed do banco de dados...');

  // Verificar se os modelos já existem
  const modelosExistentes = await prisma.fotoModelo.count();

  if (modelosExistentes > 0) {
    console.log('✅ Modelos de foto já existem no banco. Pulando seed...');
    return;
  }

  // Criar modelos de foto
  // IMPORTANTE: Você precisa fazer upload manual dessas imagens no Cloudinary
  // e atualizar os valores de id_cloudinary e url abaixo
  const modelos = [
    {
      modelo_id: 'MODELO_FOGO' as const,
      nome: 'Chamas',
      id_cloudinary: 'fogo_hntdkh',
      url: 'https://res.cloudinary.com/dbtns8xie/image/upload/v1770681864/fogo_hntdkh.png', 
    },
    {
      modelo_id: 'MODELO_RAIO' as const,
      nome: 'Raio',
      id_cloudinary: 'raio_gqqr71',
      url: 'https://res.cloudinary.com/dbtns8xie/image/upload/v1770681883/raio_gqqr71.png', 
    },
    {
      modelo_id: 'MODELO_VELOCIMETRO' as const,
      nome: 'Velocímetro',
      id_cloudinary: 'velocimetro_jhkpvj',
      url: 'https://res.cloudinary.com/dbtns8xie/image/upload/v1770681897/velocimetro_jhkpvj.png', 
    },
  ];

  console.log('📸 Criando modelos de foto...');

  for (const modelo of modelos) {
    await prisma.fotoModelo.create({
      data: modelo,
    });
    console.log(`   ✓ Modelo "${modelo.nome}" criado`);
  }

  console.log('✅ Seed concluído com sucesso!');
  console.log('\n⚠️  PRÓXIMOS PASSOS:');
  console.log('1. Fazer upload manual das imagens dos modelos no Cloudinary');
  console.log('2. Atualizar os valores de id_cloudinary e url em prisma/seed.ts');
  console.log('3. Executar novamente: npx prisma db seed\n');
}

main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
