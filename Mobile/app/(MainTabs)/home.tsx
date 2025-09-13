import React, { useEffect, useState, useMemo, useRef } from 'react';
import { View, Text, ActivityIndicator, TouchableOpacity, StyleSheet } from 'react-native';
import Charts from '@/components/Charts';
import { useAppContext } from '../../container/AppProvider';
import { useIsFocused } from '@react-navigation/native';
import { SERVER_URL, COLOR } from '@/CONST';
import DateTimePicker from '@react-native-community/datetimepicker';
import io from "socket.io-client";

export default function Home() {
  const { sharedData } = useAppContext();
  const isFocused = useIsFocused();
  const [loading, setLoading] = useState<boolean>(true);

  const [date, setDate] = useState<Date>(new Date());
  const [show, setShow] = useState<boolean>(false);

  const [labels, setLabels] = useState<string[]>([]);
  const [heartRate, setHeartRate] = useState<number[]>([]);
  const [spo2, setSpo2] = useState<number[]>([]);
  const [predict, setPredict] = useState<string>('');

  const [message, setMessage] = useState<any>('');

  const socketRef = useRef<any>(null);

  useEffect(() => {
    if(sharedData === null) return;

    if (!socketRef.current) {
      socketRef.current = io(SERVER_URL);
    }

    const socket = socketRef.current;

    socket.on("connect", () => {
      console.log("🔗 Connected to socket");
    });
    
    socket.emit('listen', sharedData._id);

    socket.on('healths', (data: any) => {
      console.log('Received data from socket:', data);
      if (data?.heartRate && data?.spo2) {
        setMessage(data);
      }
    });

    return () => {
      socket.off("connect");
      socket.off('healths');
      socket.disconnect();
      socketRef.current = null;
      console.log('Disconnected from socket server');
    }

  }, [sharedData]);


  useEffect(() => {
    if (message?.heartRate && message?.spo2) {
      if(message?.predict) setPredict(message.predict);
      let nDate = new Date(date);
      let startDate = `${nDate.getFullYear()}-${nDate.getMonth()}-${nDate.getDate()}`;
      let now = new Date();
      let startNow = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;

      if (startDate === startNow) {
        setLabels((prev) => [...prev, '']);
        setHeartRate((prev) => [...prev, message.heartRate]);
        setSpo2((prev) => [...prev, message.spo2]);
      }
    }
  }, [message]);

  useEffect(() => {
    if (isFocused && sharedData !== null) {
      setLoading(true);
      fetch(`${SERVER_URL}/health/${date.toISOString()}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'authorization': 'Bearer ' + sharedData?.token,
        }
      })
      .then((res) => res.json())
      .then((data) => {
        if (data && data.health) {
          const lb: string[] = [];
          const hr: number[] = [];
          const sp: number[] = [];
          data.health.forEach((item: any) => {
            lb.push('');
            hr.push(item.heartrate);
            sp.push(item.spo2);
          });
          setLabels(lb);
          setHeartRate(hr);
          setSpo2(sp);
        }
      })
      .catch((error) => {
        console.error('Error fetching health data:', error);
      })
      .finally(() => setLoading(false));
    }
  }, [date, sharedData, isFocused]);

  // Handle DateTimePicker visibility
  const datePicker = useMemo(() => {
    return !!show && (
      <DateTimePicker
        value={date}
        mode="date"
        display="default"
        onChange={(event, selectedDate) => {
          if (selectedDate) {
            setShow(false);
            setDate(new Date(selectedDate));
          }
        }}
      />
    );
  }, [date, show]);

  // Loading screen
  if (loading) return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={COLOR.PRIMARY} />
      <Text style={styles.txt}> Loading... </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Date Picker Button */}
      <TouchableOpacity onPress={() => setShow(true)} style={styles.dateButton}>
        <Text style={styles.dateButtonText}>
          {!!date ? new Date(date).toLocaleDateString() : new Date().toLocaleDateString()}
        </Text>
      </TouchableOpacity>

      {/* Date Picker */}
      {datePicker}

      {/* Display Charts or No Data Message */}
      {!!labels.length ? (
        <>
          <Text style={styles.txt}>Dự đoán: {predict}</Text>
          <Charts title="Heart Rate" labels={labels} data={heartRate} />
          <Charts title="Spo2" labels={labels} data={spo2} />
        </>
      ) : (
        <Text style={styles.txt}>Không có dữ liệu</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLOR.BACKGROUND,
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  txt: {
    color: COLOR.PRIMARY,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 20,
  },
  dateButton: {
    backgroundColor: COLOR.PRIMARY,
    borderRadius: 20,
    marginBottom: 20,
  },
  dateButtonText: {
    color: COLOR.WHITE,
    textAlign: 'center',
    padding: 10,
    fontWeight: 'bold',
  },
});
