import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // First create merchant if not exists
  const merchant = await prisma.merchant.upsert({
    where: { id: 'demo-merchant' },
    update: {},
    create: {
      id: 'demo-merchant',
      email: 'demo@example.com',
      passwordHash: 'demo',
      name: 'Demo Merchant',
    },
  })
  console.log('Merchant:', merchant.id)

  const existing = await prisma.campaign.findUnique({
    where: { id: 'demo' },
  })

  if (existing) {
    console.log('Demo campaign already exists')
    return
  }

  await prisma.campaign.create({
    data: {
      id: 'demo',
      merchantId: 'demo-merchant',
      name: 'Demo Campaign',
      gameId: 'spin-wheel',
      status: 'published',
      canvas: {
        merchantId: 'demo-merchant',
        name: 'Demo Campaign',
        gameId: 'spin-wheel',
        gameConfig: {
          visuals: {
            rimColor: '#7c3aed',
            spinDuration: 4000,
          },
          behavior: {},
        },
        steps: [
          {
            id: 'step-1',
            type: 'game',
            order: 0,
            elements: [
              {
                id: 'head-1',
                type: 'headline',
                x: 20,
                y: 60,
                w: 350,
                h: 60,
                locked: false,
                visible: true,
                props: {
                  text: 'Spin & Win!',
                  color: '#ffffff',
                  fontSize: 32,
                  fontWeight: '700',
                  fontFamily: 'sans-serif',
                  align: 'center',
                },
              },
              {
                id: 'sub-1',
                type: 'subheadline',
                x: 40,
                y: 130,
                w: 310,
                h: 40,
                locked: false,
                visible: true,
                props: {
                  text: 'Try your luck and win exciting prizes',
                  color: '#a0a0a0',
                  fontSize: 16,
                  fontWeight: '400',
                  fontFamily: 'sans-serif',
                  align: 'center',
                },
              },
              {
                id: 'game-1',
                type: 'game-slot',
                x: 45,
                y: 200,
                w: 300,
                h: 400,
                locked: false,
                visible: true,
                props: {},
              },
              {
                id: 'btn-1',
                type: 'button',
                x: 100,
                y: 650,
                w: 190,
                h: 50,
                locked: false,
                visible: true,
                props: {
                  label: 'Terms & Conditions',
                  color: '#a0a0a0',
                  backgroundColor: 'transparent',
                  borderRadius: 8,
                  fontSize: 12,
                  action: { type: 'url', url: '#' },
                },
              },
            ],
          },
        ],
        behavior: {
          rewardPool: [
            {
              id: 'reward-1',
              label: '₹500 Cash',
              value: 500,
              type: 'cash',
              probability: 0.1,
              remaining: 10,
              totalAllocated: 10,
            },
            {
              id: 'reward-2',
              label: '₹200 Cash',
              value: 200,
              type: 'cash',
              probability: 0.3,
              remaining: 30,
              totalAllocated: 30,
            },
            {
              id: 'reward-3',
              label: 'Better Luck',
              value: 0,
              type: 'none',
              probability: 0.6,
              remaining: 100,
              totalAllocated: 100,
            },
          ],
          totalPlays: 100,
          playsPerUser: 1,
          startAt: new Date().toISOString(),
          endAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        },
        status: 'published',
      },
    },
  })

  console.log('Demo campaign created successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
