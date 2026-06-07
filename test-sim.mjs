// 简单的仿真测试脚本，直接验证核心逻辑

const CANVAS_WIDTH = 900;
const CANVAS_HEIGHT = 600;
const ARRIVE_RADIUS = 60;

const EXITS = [
  { id: 'exit1', name: '出口A', x: 10, y: 250, width: 80, rate: 2 },
  { id: 'exit2', name: '出口B', x: 810, y: 510, width: 80, rate: 2 },
];

const ROOMS = [
  { id: 'office1', x: 60, y: 40, width: 200, height: 150, personCount: 15 },
  { id: 'office2', x: 280, y: 40, width: 200, height: 150, personCount: 15 },
  { id: 'office3', x: 500, y: 40, width: 200, height: 150, personCount: 15 },
  { id: 'office4', x: 60, y: 270, width: 250, height: 220, personCount: 15 },
  { id: 'meeting', x: 450, y: 270, width: 390, height: 220, personCount: 20 },
];

const PIXELS_PER_METER = 10;
const WALK_SPEED = 1.2;
const EXIT_RATE = 2;
const TOTAL_PEOPLE = 80;

function getDistance(p1, p2) {
  const dx = p1.x - p2.x;
  const dy = p1.y - p2.y;
  return Math.sqrt(dx * dx + dy * dy);
}

function getExitCenter(exit) {
  if (exit.x < 50) {
    return { x: exit.x, y: exit.y + exit.width / 2 };
  }
  if (exit.x > CANVAS_WIDTH - 100) {
    return { x: exit.x + exit.width, y: exit.y + exit.width / 2 };
  }
  if (exit.y < 50) {
    return { x: exit.x + exit.width / 2, y: exit.y };
  }
  return { x: exit.x + exit.width / 2, y: exit.y + exit.width };
}

function findNearestExit(person, exits) {
  let minDist = Infinity;
  let nearestId = exits[0].id;
  for (const exit of exits) {
    const center = getExitCenter(exit);
    const dist = getDistance(person, center);
    if (dist < minDist) {
      minDist = dist;
      nearestId = exit.id;
    }
  }
  return nearestId;
}

function generatePeople() {
  const people = [];
  let id = 0;
  
  const totalRoomPeople = ROOMS.reduce((sum, r) => sum + r.personCount, 0);
  const scale = TOTAL_PEOPLE / totalRoomPeople;
  
  for (const room of ROOMS) {
    const count = Math.round(room.personCount * scale);
    for (let i = 0; i < count; i++) {
      const padding = 15;
      const x = room.x + padding + Math.random() * (room.width - padding * 2);
      const y = room.y + padding + Math.random() * (room.height - padding * 2);
      
      const person = {
        id: id++,
        x,
        y,
        targetExitId: '',
        speed: WALK_SPEED * PIXELS_PER_METER * (0.8 + Math.random() * 0.4),
        color: 'red',
        evacuated: false,
        waiting: false,
        waitStartTime: 0,
      };
      
      person.targetExitId = findNearestExit({ x: person.x, y: person.y }, EXITS);
      people.push(person);
    }
  }
  
  return people;
}

function updatePersonPosition(person, dt, speedMultiplier, currentSimTime) {
  if (person.evacuated) return person;
  
  const exit = EXITS.find(e => e.id === person.targetExitId);
  if (!exit) return person;
  
  const target = getExitCenter(exit);
  const dx = target.x - person.x;
  const dy = target.y - person.y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  
  const speed = person.speed * speedMultiplier;
  const moveDist = speed * dt;
  const boundaryPadding = 32;
  
  let newX, newY;
  
  if (dist > 0) {
    const actualMove = Math.min(moveDist, dist);
    const ratio = actualMove / dist;
    newX = person.x + dx * ratio;
    newY = person.y + dy * ratio;
  } else {
    newX = person.x;
    newY = person.y;
  }
  
  newX = Math.max(boundaryPadding, Math.min(CANVAS_WIDTH - boundaryPadding, newX));
  newY = Math.max(boundaryPadding - 5, Math.min(CANVAS_HEIGHT - boundaryPadding + 5, newY));
  
  const newDist = getDistance({ x: newX, y: newY }, target);
  const waiting = newDist <= ARRIVE_RADIUS;
  
  return {
    ...person,
    x: newX,
    y: newY,
    waiting,
    waitStartTime: waiting ? (person.waiting ? person.waitStartTime : currentSimTime) : 0
  };
}

function getPeopleAtExit(people, exitId) {
  const exit = EXITS.find(e => e.id === exitId);
  if (!exit) return [];
  
  const center = getExitCenter(exit);
  
  return people.filter(p => 
    !p.evacuated && 
    p.targetExitId === exitId && 
    getDistance({ x: p.x, y: p.y }, center) <= ARRIVE_RADIUS
  ).sort((a, b) => {
    const distA = getDistance({ x: a.x, y: a.y }, center);
    const distB = getDistance({ x: b.x, y: b.y }, center);
    return distA - distB;
  });
}

// 主仿真循环
function runSimulation() {
  console.log('🚀 开始仿真测试...');
  console.log(`总人数: ${TOTAL_PEOPLE}`);
  console.log(`行走速度: ${WALK_SPEED} m/s`);
  console.log(`出口速率: ${EXIT_RATE} 人/秒/出口`);
  console.log('---');
  
  let people = generatePeople();
  let simTime = 0;
  const tokens = { exit1: 0, exit2: 0 };
  const exitStats = { exit1: 0, exit2: 0 };
  
  const fps = 60;
  const deltaTime = 1 / fps;
  const speedMultiplier = 1;
  const dt = deltaTime * speedMultiplier;
  
  let frameCount = 0;
  const maxFrames = 60 * 600; // 最多模拟 600 秒
  
  const personIndexMap = new Map();
  people.forEach((p, i) => personIndexMap.set(p.id, i));
  
  while (frameCount < maxFrames) {
    simTime += dt;
    frameCount++;
    
    // 补充令牌
    for (const exit of EXITS) {
      tokens[exit.id] = (tokens[exit.id] || 0) + dt * EXIT_RATE;
      if (tokens[exit.id] > EXIT_RATE * 2) {
        tokens[exit.id] = EXIT_RATE * 2;
      }
    }
    
    // 阶段一：移动所有人
    for (let i = 0; i < people.length; i++) {
      if (people[i].evacuated) continue;
      people[i] = updatePersonPosition(people[i], deltaTime, speedMultiplier, simTime);
    }
    
    // 阶段二：按出口处理疏散
    for (const exit of EXITS) {
      const exitId = exit.id;
      let exitToken = tokens[exitId] || 0;
      
      const peopleAtExit = getPeopleAtExit(people, exitId);
      
      for (const person of peopleAtExit) {
        if (exitToken >= 1) {
          const idx = personIndexMap.get(person.id);
          if (idx !== undefined) {
            people[idx] = { ...people[idx], evacuated: true };
            exitToken -= 1;
            exitStats[exitId]++;
          }
        } else {
          break;
        }
      }
      
      tokens[exitId] = exitToken;
    }
    
    // 检查是否完成
    const evacuatedCount = people.filter(p => p.evacuated).length;
    if (evacuatedCount >= people.length) {
      console.log(`✅ 疏散完成！`);
      console.log(`总耗时: ${simTime.toFixed(2)} 秒`);
      console.log(`总帧数: ${frameCount}`);
      console.log(`出口A疏散: ${exitStats.exit1} 人`);
      console.log(`出口B疏散: ${exitStats.exit2} 人`);
      console.log(`总计: ${exitStats.exit1 + exitStats.exit2} 人`);
      return true;
    }
    
    // 每100帧输出一次进度
    if (frameCount % 600 === 0) {
      const remaining = people.filter(p => !p.evacuated).length;
      const queue1 = getPeopleAtExit(people, 'exit1').length;
      const queue2 = getPeopleAtExit(people, 'exit2').length;
      console.log(`⏱️  ${simTime.toFixed(1)}s | 已疏散: ${evacuatedCount}/${people.length} | 剩余: ${remaining} | 出口A排队: ${queue1} | 出口B排队: ${queue2} | 令牌A: ${tokens.exit1.toFixed(2)} | 令牌B: ${tokens.exit2.toFixed(2)}`);
    }
  }
  
  // 超时
  const evacuatedCount = people.filter(p => p.evacuated).length;
  const remaining = people.filter(p => !p.evacuated);
  console.log(`❌ 仿真超时（${maxFrames}帧），未完成疏散`);
  console.log(`已疏散: ${evacuatedCount}/${people.length}`);
  console.log(`剩余: ${remaining.length} 人`);
  
  console.log('\n剩余人员详情:');
  remaining.slice(0, 10).forEach(p => {
    const exit = EXITS.find(e => e.id === p.targetExitId);
    const center = getExitCenter(exit);
    const dist = getDistance({ x: p.x, y: p.y }, center);
    console.log(`  人员#${p.id}: 位置(${p.x.toFixed(1)}, ${p.y.toFixed(1)}), 目标=${p.targetExitId}, 距离出口=${dist.toFixed(1)}, 到达范围内=${dist <= ARRIVE_RADIUS}`);
  });
  
  if (remaining.length > 10) {
    console.log(`  ... 还有 ${remaining.length - 10} 人`);
  }
  
  return false;
}

// 运行多次测试，排除随机因素
const TEST_COUNT = 5;
let successCount = 0;

for (let i = 0; i < TEST_COUNT; i++) {
  console.log(`\n===== 第 ${i + 1} 次测试 =====`);
  if (runSimulation()) {
    successCount++;
  }
}

console.log(`\n===== 测试结果 =====`);
console.log(`${TEST_COUNT} 次测试中成功 ${successCount} 次`);
