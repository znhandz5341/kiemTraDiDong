import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { initDB } from '../db';

export default function Home() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    initDB().then(() => setReady(true)).catch(err => console.log(err));
  }, []);

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Text>{ready ? "DB Ready!" : "Initializing..."}</Text>
    </View>
  );
}
