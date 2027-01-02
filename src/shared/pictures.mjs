// Every picture the Path uses: one entry per Moment, keyed by the Moment's id. A picture is the art folder, the
// frames that show it, the alt text per frame and, for a scene, the spots a child can tap. Stage content names a picture by
// its id: a Moment (`id`, joined by src/content/index.mjs), a chat or story (`picture`), or a word (`pic`).
// The pictures themselves are in public/art/<art>/ (drawn from art/).
// A word's picture is a close-up of one spot: this square of the scene, with a little room around the thing.
// The draw command draws it large from art/, so it stays sharp: public/art/words/<word id>.webp.
export function closeUp(spot,W=1080,H=1000){
  const side=Math.min(Math.max(spot.w*W,spot.h*H)*1.2,H), at=(mid,size)=>Math.max(0,Math.min(mid*size-side/2,size-side));
  return {x:at(spot.x+spot.w/2,W),y:at(spot.y+spot.h/2,H),side};
}
export const PICTURES={
  "bath-in":{
    art:"bath", frames:["refuse","curious","eyes","shampoo","in"],
    alt:{
      refuse:"A child stands on the bath mat with arms folded. A parent beckons from beside the bath.",
      curious:"The child has come up to the bath and holds the edge, looking curious. A rubber duck sits in the foam.",
      eyes:"The child covers their eyes with both hands, still on the mat.",
      shampoo:"The child is in the bath. The parent is about to pour shampoo.",
      in:"The child sits happily in the bath with foam on their head, next to the duck.",
    },
    spots:{
      duck: {x:.435,y:.465,w:.15, h:.13, en:"the duck",frames:["refuse","curious","eyes"]},
      water:{x:.555,y:.52, w:.30, h:.075,en:"the water",frames:["refuse","curious","eyes"]},
      tub:  {x:.43, y:.595,w:.51, h:.26, en:"the bath"},
      face: {x:.145,y:.43, w:.15, h:.16, en:"their face",frames:["refuse","eyes"]},   // the child and the duck move
      soapy:{x:.465,y:.40,w:.14, h:.15, en:"their face",frames:["shampoo","in"]},
      floating:{x:.67,y:.47,w:.14,h:.12,en:"the duck",frames:["shampoo","in"]},
    },
  },
  "dress-up":{
    art:"dress", frames:["refuse","search","cat","dressed","happy"],
    alt:{
      refuse:"A child in striped pyjamas stands with folded arms and a cross face. A parent stands with hands on hips. A T-shirt and trousers lie on a stool, and a grey cat sleeps on the rug.",
      search:"The child shrugs with both hands open. The parent looks puzzled and holds one arm out towards the bed. The cat is asleep.",
      cat:"The sleeping cat has a big striped sock pulled over its head. The child points at it and laughs, and the parent laughs too.",
      dressed:"The child, still in pyjamas, holds a pair of dark green trousers out to one side. The parent raises a hand to encourage them.",
      happy:"The child is dressed in a striped T-shirt and trousers, arms in the air. The parent cheers. The stool is empty.",
    },
    spots:{
      clothes: {x:.052,y:.596,w:.196,h:.2,en:"the clothes",frames:["refuse","search","cat"]},
      bed: {x:.745,y:.52,w:.25,h:.38,en:"the bed"},
      cat: {x:.407,y:.6,w:.333,h:.346,en:"the cat",frames:["refuse","search","cat"]},
      trousers: {x:.185,y:.53,w:.135,h:.225,en:"the trousers",frames:["dressed"]},
    },
  },
  "out-door":{
    art:"door", frames:["refuse","shoes","coat","bag","door"],
    alt:{
      refuse:"A child in sky-blue socks and shorts stands with arms folded and a cross face beside a closed red front door, while a parent with hands on hips stands next to it; a yellow coat hangs on a hook, red shoes lie on the floor, a navy school bag stands on the floor, and a plain clock hangs on the wall.",
      shoes:"The child, still cross, now has red shoes on and arms hanging down, while the parent's arm stretches towards the yellow coat on the hook.",
      coat:"The child wears the yellow coat with arms folded inside it, and the parent points down towards the navy school bag on the floor.",
      bag:"The child stands with the navy school bag on their back, straps over both shoulders, and the parent smiles by the red door with one arm out to the side.",
      door:"The red front door is open onto a sunny street; the child stands in front of it waving, and the parent, further left, looks surprised with one arm raised.",
    },
    spots:{
      door: {x:.72,y:.1,w:.23,h:.645,en:"the door"},
      coat: {x:.08,y:.21,w:.17,h:.23,en:"the coat",frames:["refuse","shoes"]},
      shoes: {x:.028,y:.76,w:.17,h:.125,en:"the shoes",frames:["refuse"]},
      bag: {x:.385,y:.745,w:.13,h:.14,en:"the school bag",frames:["refuse","shoes","coat"]},
    },
  },
  "park-home":{
    art:"park", frames:["refuse","more","ball","hand","home"],
    alt:{
      refuse:"A child sits on a still wooden swing with arms folded and a cross face, while a parent stands beside it holding out one hand; a red and cream ball lies in the grass.",
      more:"The child swings high, grinning and holding both ropes, while the parent stands raising one finger; the red and cream ball is still in the grass.",
      ball:"The child stands clear of the swing with both hands raised in surprise, while the parent points down at the red and cream ball in the grass.",
      hand:"The child reaches up to take the parent's outstretched hand, with the red and cream ball tucked under the other arm.",
      home:"The child and parent hold hands in front of a park gate at dusk, the child holding the ball in the other hand, with a lamp post lit beside the bench.",
    },
    spots:{
      swing: {x:.052,y:.282,w:.328,h:.608,en:"the swing"},
      ball: {x:.383,y:.814,w:.128,h:.142,en:"the ball",frames:["refuse","more","ball"]},
      hand: {x:.435,y:.53,w:.12,h:.12,en:"your hand",frames:["hand","home"]},
    },
  },
  "homework":{
    art:"homework", frames:["slump","look","give","found","cat","done"],
    alt:{
      slump:"The child sits at the far end of the table, cross-faced, with chin resting on folded forearms, while the parent reaches an open hand towards the empty chair on the left.",
      look:"The child, surprised, lifts the corner of the open homework book, while the parent looks puzzled and points down at the book.",
      give:"The parent, smiling, holds out a chunky yellow pencil, and the child reaches a hand towards it.",
      found:"The child holds up a chunky yellow pencil and smiles, while the parent beams beside the table.",
      cat:"The child holds up a big sheet of paper with a mustard cat drawn on it, while the parent laughs with both hands on the table and the pencil lies on the table at the left.",
      done:"A cat drawing is pinned to the wall above the table, the open book has a few pencil dashes on it, the pencil lies on the table, and both the parent and the child are smiling with one of the child's arms raised.",
    },
    spots:{
      chair: {x:.037,y:.48,w:.133,h:.44,en:"the chair"},
      book: {x:.481,y:.606,w:.15,h:.12,en:"the homework book"},
      milk: {x:.852,y:.581,w:.12,h:.12,en:"the glass of milk"},
      cat: {x:.665,y:.586,w:.154,h:.172,en:"the cat drawing",frames:["cat"]},
      pencil: {x:.545,y:.4,w:.09,h:.2,en:"the pencil",frames:["give"]},
    },
  },
  "dinner":{
    art:"dinner", frames:["refuse","seated","taste","empty"],
    alt:{
      refuse:"A child stands apart on the left in tomato-red shoes with folded arms and a cross face, while a parent by the kitchen table stretches one arm towards an empty wooden chair and rests the other hand on the table; a bowl of red soup with pale steam sits on the table.",
      seated:"The child now sits at the table on the wooden chair, arms folded and leaning to look at the bowl of soup, while the parent reaches an open hand towards the bowl and rests the other hand on the table.",
      taste:"The child holds a spoonful of soup just below their mouth with a curious expression, and the parent leans in smiling with both hands resting on the table.",
      empty:"The child holds the empty upturned bowl over their head with both hands, grinning, and the parent laughs with both hands resting on the table.",
    },
    spots:{
      chair: {x:.26,y:.33,w:.14,h:.3,en:"the chair",frames:["refuse"]},
      soup: {x:.44,y:.45,w:.25,h:.18,en:"the soup",frames:["refuse","seated","taste"]},
      spoon: {x:.705,y:.575,w:.17,h:.12,en:"the spoon",frames:["refuse","seated"]},
    },
  },
  "hide-seek":{
    art:"hide", frames:["behind","cat","found","swap","happy"],
    alt:{
      behind:"The child is hidden behind the curtain, with one eye, a cheek and half their hair showing at its edge and one striped sock poking out at the bottom, while the parent stands with hands on hips.",
      cat:"The grey cat leans down to sniff the striped sock, its nose at the toe, while the parent looks over, smiling.",
      found:"The curtain is pulled aside and the child laughs with both arms up, while the parent stands to the right with one arm stretched towards them and the other hand on the hip.",
      swap:"The parent peeks over the back of the sofa with both hands on it, while the child stands in the middle of the room with both hands over their eyes.",
      happy:"The child and parent stand close together, the parent's hand resting on the child's shoulder and the child's near arm hanging down, while the grey cat sits on the sofa seat.",
    },
    spots:{
      curtain: {x:.01,y:.01,w:.36,h:.82,en:"the curtain"},
      feet: {x:.262,y:.831,w:.136,h:.125,en:"the foot",frames:["behind","cat"]},
      cat: {x:.45,y:.72,w:.12,h:.23,en:"the cat",frames:["behind","found","swap"]},
      sofa: {x:.63,y:.5,w:.37,h:.41,en:"the sofa"},
    },
  },
  "bed-in":{
    art:"bed", frames:["refuse","bounce","teddy","tucked","asleep"],
    alt:{
      refuse:"The child stands in striped pyjamas with arms folded and a cross face, left of the bed, while the parent points towards the bed with a hand on hip, and the teddy sits on the rug at the far left.",
      bounce:"The child jumps in the air above the bed in striped pyjamas with arms up, while the parent stands smiling with hands on hips and the teddy sits on the rug.",
      teddy:"The child stands in striped pyjamas hugging the brown teddy to their chest, while the parent stands smiling beside them.",
      tucked:"The child lies in bed with their head on the pillow beside the teddy and the blanket pulled up to the chin, while the parent leans in from behind the bed with one hand on the blanket.",
      asleep:"The child sleeps with eyes closed under the blanket beside the teddy, the night light is off and the room is darker with moonlight from the window, while the parent stands smiling at the left.",
    },
    spots:{
      lamp: {x:.04,y:.09,w:.2,h:.17,en:"the night light"},
      blanket: {x:.53,y:.6,w:.185,h:.17,en:"the blanket"},
      bed: {x:.725,y:.5,w:.265,h:.4,en:"the bed"},
      teddy: {x:.04,y:.68,w:.16,h:.23,en:"the teddy",frames:["refuse","bounce"]},
    },
  },
  // Drawn for a chat or story only, so nothing in them is tapped.
  school:{
    art:"school", frames:["meet","shrug","laugh","walk"],
    alt:{
      meet:"A child with a school bag on their back smiles and reaches out in front of a school. A parent smiles back, hands on hips, and a second bag stands between them.",
      shrug:"The child shrugs with both hands open. The parent looks unsure.",
      laugh:"The child and the parent both laugh with their eyes shut.",
      walk:"The child and the parent hold hands in front of the school, both smiling.",
    },
  },
  bus:{
    art:"bus", frames:["sit","window","stop"],
    alt:{
      sit:"A child sits on a yellow bus seat with arms folded and a cross face. A parent sits smiling on the seat beside them, under a wide window.",
      window:"The child points up at the window, mouth open. A brown dog runs past outside.",
      stop:"The child is asleep on the bus seat. A small pink house with a red roof stands outside the window.",
    },
  },
  baking:{
    art:"baking", frames:["start","flour","mess","cake"],
    alt:{
      start:"A child behind a kitchen table grins and holds up a wooden spoon beside a big mixing bowl. A parent stands next to them, and there is an oven behind.",
      flour:"The child tips a bag of flour into the bowl and a white cloud puffs up. The parent looks worried.",
      mess:"Flour covers the table, the floor and the child's face and hair. The grey cat sits by the table with flour on its fur.",
      cake:"A pink iced cake stands on the table. The child and the parent cheer with their arms up.",
    },
  },
  rain:{
    art:"rain", frames:["window","cross","umbrella","sun"],
    alt:{
      window:"Rain runs down a big living room window. A child and a parent stand in front of it.",
      cross:"It is still raining. The child folds their arms with a cross face, and the parent looks unsure.",
      umbrella:"The child stands indoors in a yellow coat under a big open red umbrella. The parent looks surprised.",
      sun:"The rain has stopped and the sun shines in the window. The child smiles in the yellow coat, ready to go.",
    },
  },
  birthday:{
    art:"birthday", frames:["cake","blow","relight","present"],
    alt:{
      cake:"Grandpa sits at a table in a paper hat, laughing, behind a cake with one candle. A parent and a child stand beside him. There are balloons.",
      blow:"Grandpa blows at the candle, and its flame leans over. The parent and the child laugh.",
      relight:"The candle is burning again, with sparks. Everyone is surprised, and the child points up.",
      present:"The child has put a wrapped present on the table. Grandpa laughs. The candle is still burning.",
    },
  },
  restaurant:{
    art:"restaurant", frames:["order","hot","spill","bill","menu","soup","sorry","spoon"],
    alt:{
      order:"A parent and a child sit at a table with a checked cloth and empty plates. The child points at the waiter, who holds a notepad.",
      hot:"The food has come. Steam rises from the child's plate, and the child leans back with an open mouth.",
      spill:"The glass has fallen over and there is water on the table. The parent, the child and the waiter all look surprised.",
      bill:"The plates are empty and there are coins on the table. The waiter smiles and holds the notepad.",
      menu:"Grandpa sits beside a parent at the table with the checked cloth. He points at the waiter's notepad. There is no food yet.",
      soup:"The waiter has brought Grandpa a bowl of hot red soup, and holds out a hand towards it. Everyone smiles.",
      sorry:"Grandpa holds up a hand and looks unhappy. His soup is still steaming. The parent and the waiter look surprised.",
      spoon:"Grandpa holds up a spoon and laughs. So do the parent and the waiter. The soup has stopped steaming.",
    },
  },
  suitcase:{
    art:"suitcase", frames:["packing","stuck","teddy"],
    alt:{
      packing:"A parent packs clothes into an open red suitcase on a bed. A smiling child holds up a yellow toy duck.",
      stuck:"The suitcase won't shut. The parent leans on the sloping lid, and clothes stick out. The child looks on, mouth open.",
      teddy:"The suitcase is open again and Teddy is sitting in it. The parent is surprised. The child laughs and points up.",
    },
  },
  tale:{
    art:"tale", frames:["frog","speak","prince"],
    alt:{
      frog:"A poor man in a straw hat points at a frog with a crown. It sits on the edge of a well. There is a castle on a hill.",
      speak:"The frog on the well opens its mouth and speaks. The poor man is surprised.",
      prince:"The frog has gone from the well. A laughing prince with a crown stands there, and the poor man raises his hands in surprise.",
    },
  },
  night:{
    art:"night", frames:["talk","differ","laugh","asleep"],
    alt:{
      talk:"Two parents sit at the kitchen table at night with mugs. One is talking, and the other smiles and listens.",
      differ:"The two parents don't agree. One raises a hand and looks unsure, and the other points.",
      laugh:"The two parents laugh together at the kitchen table.",
      asleep:"One parent has nodded off with folded arms on the table. The other one smiles.",
    },
  },
  phone:{
    art:"phone", frames:["ask","drawer","game"],
    alt:{
      ask:"The older child sits on the sofa and holds up a phone, smiling. A parent looks unsure and raises a hand.",
      drawer:"The parent puts the phone away in a drawer. The older child doesn't look happy about it.",
      game:"There is a board game on the chest of drawers. The parent and the older child laugh and play.",
    },
  },
  friends:{
    art:"friends", frames:["talking","toast","quarrel","late"],
    alt:{
      talking:"Four friends sit at a dinner table at night and all talk at once.",
      toast:"The four friends raise their glasses and laugh.",
      quarrel:"Two of the friends argue with their hands up. The other two look worried.",
      late:"It is late. One friend has gone home, and the two hosts have nodded off. The last guest is still talking, laughing.",
    },
  },
  market:{
    art:"market", frames:["choose","weigh","pay","home"],
    alt:{
      choose:"A parent points at the fruit on a market stall with a striped awning. A child holds an empty basket, mouth open. The stallholder waves.",
      weigh:"The stallholder piles red fruit on the scales. The child and the parent smile.",
      pay:"The parent gives the stallholder some coins. The child's basket is full of grapes, carrots and chocolate.",
      home:"In the kitchen, a parent with a beard holds up a shopping list. The other parent, behind the full basket, looks surprised.",
    },
  },
  doctor:{
    art:"doctor", frames:["hurt","chest","plaster","teddy"],
    alt:{
      hurt:"A child sits on a doctor's couch with a teddy next to them, mouth open. The doctor, in a white coat, holds out a hand.",
      chest:"The doctor listens to the child's chest with a stethoscope, eyes shut.",
      plaster:"The child holds up an arm with a pink plaster on it, and smiles. The doctor smiles too.",
      teddy:"The doctor listens to the teddy, who has two plasters. The child laughs.",
    },
  },
  call:{
    art:"call", frames:["wave","forehead","drawing","bye"],
    alt:{
      wave:"A child at a table waves at a big screen. On it, a grandma with glasses waves back, and a grandpa looks surprised.",
      forehead:"Only the top of the grandpa's head shows on the screen. The child points at it. The grandma laughs.",
      drawing:"The child holds up a drawing of an orange cat. On the screen, the grandma looks surprised and the grandpa laughs.",
      bye:"It is night outside. The child waves with eyes shut, and both grandparents wave goodbye on the screen.",
    },
  },
  // One kitchen (art/kitchenScene.ts) for two chats and two stories. Each names only the frames that fit what it says.
  breakfast:{
    art:"kitchen", frames:["hungry","milk","cross","cheese","apple"],
    alt:{
      hungry:"A child at the kitchen table holds out an open hand. A parent sits beside them, smiling. There is a loaf and a piece of cheese on the table.",
      milk:"A glass of milk stands in front of the child, who waves an arm in the air. The parent laughs.",
      cross:"The child folds their arms with a cross face. The parent looks unsure.",
      cheese:"The child holds out a piece of cheese. The plate beside them is empty.",
      apple:"The child holds up a red apple and laughs. The parent laughs too.",
    },
  },
  snack:{
    art:"kitchen", frames:["biscuits","biscuit","snack"],
    alt:{
      biscuits:"Two biscuits lie on a plate on the kitchen table. The child holds out an open hand, and the parent looks unsure.",
      biscuit:"The child holds up a biscuit and laughs. One is left on the plate.",
      snack:"There is a banana and a glass of milk on the table. The child waves an arm in the air, and the parent laughs.",
    },
  },
  "cat-breakfast":{
    art:"kitchen", frames:["guest","offer","choose","gone","thief"],
    alt:{
      guest:"The grey cat sits on a stool at the kitchen table. The parent holds out a hand towards it. There is cheese on a plate.",
      offer:"The parent slides a glass of milk towards the cat.",
      choose:"The parent has an apple in one hand and shows the cat a bowl of soup with the other.",
      gone:"The cat's stool is empty, and only crumbs are left on the cheese plate. The parent looks surprised.",
      thief:"The cat is back at the table with the cheese in front of it. The parent points at it and laughs.",
    },
  },
  "late-kitchen":{
    art:"kitchen", frames:["night","caught"],
    alt:{
      night:"The kitchen at night, with the lamp on. An open box of chocolates is on the table, and the parent looks surprised.",
      caught:"The grey cat sits on the kitchen table next to the box of chocolates. The parent points at it.",
    },
  },
};
