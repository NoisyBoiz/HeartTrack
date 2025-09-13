import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View, Text, TextInput, Alert , ActivityIndicator} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import RNPickerSelect from 'react-native-picker-select';
import { useAppContext } from '../container/AppProvider';
import { SERVER_URL, COLOR } from '@/CONST';
import { router } from 'expo-router';

interface Patient {
    _id: string;
    dob: Date;
    gender: boolean;
    phone: string;
    address: string;
    height: number;
    weight: number;
    smoke: boolean;
    alcohol: boolean;
}

const safeParseDate = (date: any): Date => {
    if (!date || isNaN(new Date(date).getTime())) return new Date();
    return new Date(date);
};

export default function EditProfile() {
    const {sharedData, setSharedData} = useAppContext();
    const [loading, setLoading] = useState<boolean>(false);

    const [profile, setProfile] = useState<Patient>({
        _id: '',
        dob: new Date(),
        gender: true,
        phone: '',
        address: '',
        height: 0,
        weight: 0,
        smoke: false,
        alcohol: false
    });
    
    const [showDob, setShowDob] = useState<boolean>(false);

    const onChange = (field: keyof Patient, value: any) => {
        setProfile(prev => prev ? { ...prev, [field]: value } : prev);
    };

    useEffect(() => {
        if (!sharedData) return;
        setProfile({
            _id: sharedData?._id || '',
            dob: safeParseDate(sharedData?.dob) || new Date(),
            gender: sharedData?.gender ?? true,
            phone: sharedData?.phone || '',
            address: sharedData?.address || '',
            height: sharedData?.height || 0,
            weight: sharedData?.weight || 0,
            smoke: sharedData?.smoke || false,
            alcohol: sharedData?.alcohol || false,
        } as Patient);
    }, [sharedData]);

    const handleEditProfile = () => {
        if (!profile) {
            Alert.alert('Lỗi', 'Dữ liệu không hợp lệ!');
            return;
        }
        setLoading(true);
        fetch(`${SERVER_URL}/user/updateProfile`, {
            method: 'PUT',
            headers: { 
                'Content-Type': 'application/json', 
                'authorization': `Bearer ${sharedData?.token}`
            },
            body: JSON.stringify(profile),
        })
        .then(response => response.json())
        .then(data => {
            console.log('🚀 ~ file: editProfile.tsx ~ line 10 ~ handleEditProfile ~ data', data);
            data.info.token = sharedData?.token;
            setSharedData(data.info);
            Alert.alert('Thành công', 'Cập nhật thông tin thành công');
        })
        .catch(error => {
            Alert.alert('Lỗi', error.toString());
        })
        .finally(() => {
            setLoading(false);
        });
        router.replace('/(MainTabs)/profile');
    };

    if (loading) return (
        <View style={styles.container}>
          <ActivityIndicator size="large" color={COLOR.PRIMARY} />
          <Text style={{color: COLOR.PRIMARY, textAlign: 'center',fontSize: 20, fontWeight: 'bold', marginTop: 20,}}> Loading... </Text>
        </View>
    );
    
    return (
        <ScrollView style={{backgroundColor: COLOR.BACKGROUND}}>
            <View style={styles.container}>
                <Text style={styles.label}>Giới tính</Text>
                <RNPickerSelect
                    style={{ inputIOS: styles.picker, inputAndroid: styles.picker }}
                    onValueChange={value => onChange('gender', value)}
                    items={[
                        { label: 'Nam', value: true },
                        { label: 'Nữ', value: false },
                    ]}
                    value={profile?.gender}
                />

                <Text style={styles.label}>Ngày sinh</Text>
                <TouchableOpacity onPress={() => setShowDob(true)} style={styles.dateButton}>
                    <Text style={styles.dateText}>
                        {profile?.dob ? new Date(profile.dob).toLocaleDateString() : 'Ngày sinh'}
                    </Text>
                </TouchableOpacity>
                {!!showDob && (
                    <DateTimePicker
                        value={safeParseDate(profile?.dob)}
                        mode="date"
                        display="default"
                        onChange={(event, selectedDate) => {
                            if (event.type === 'set' && selectedDate) {
                                onChange('dob', selectedDate);
                            }
                            setShowDob(false);
                        }}
                    />
                )}

                <Text style={styles.label}>Điện thoại</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Điện thoại"
                    value={profile?.phone || ''}
                    onChangeText={value => onChange('phone', value)}
                />

                <Text style={styles.label}>Địa chỉ</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Địa chỉ"
                    value={profile?.address || ''}
                    onChangeText={value => onChange('address', value)}
                />

                <Text style={styles.label}>Chiều cao</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Chiều cao"
                    value={profile?.height ? profile.height.toString() : ''}
                    onChangeText={value => onChange('height', parseInt(value, 10) || 0)} 
                />


                <Text style={styles.label}>Cân nặng</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Cân nặng"
                    value={profile?.weight ? profile.weight.toString() : ''}
                    onChangeText={value => onChange('weight', parseInt(value, 10) || 0)}
                />

                <Text style={styles.label}>Hút thuốc</Text>
                <RNPickerSelect
                    style={{ inputIOS: styles.picker, inputAndroid: styles.picker }}
                    onValueChange={value => onChange('smoke', value)}
                    items={[
                        { label: 'Không', value: false },
                        { label: 'Có', value: true }
                    ]}
                    value={profile?.smoke}
                />

                <Text style={styles.label}>Uống rượi, bia</Text>
                <RNPickerSelect
                    style={{ inputIOS: styles.picker, inputAndroid: styles.picker }}
                    onValueChange={value => onChange('alcohol', value)}
                    items={[
                        { label: 'Không', value: false },
                        { label: 'Có', value: true }
                    ]}
                    value={profile?.alcohol}
                />

                <TouchableOpacity style={styles.saveButton} onPress={handleEditProfile}>
                    <Text style={styles.saveText}>Lưu</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}


const styles = StyleSheet.create({
    container: { padding: 16 },
    label: { fontSize: 15, fontWeight: 'bold', marginBottom: 5, color: COLOR.BLACK },
    input: { width: '100%', height: 50, marginBottom: 15, paddingHorizontal: 10, borderRadius: 10, backgroundColor: COLOR.LIGHT_GRAY },
    picker: { fontSize: 16, paddingHorizontal: 10, marginBottom: 10, backgroundColor: COLOR.LIGHT_GRAY },
    dateButton: { padding: 10, marginBottom: 16, backgroundColor: COLOR.LIGHT_GRAY },
    dateText: { fontSize: 16 },
    saveButton: { backgroundColor: COLOR.PRIMARY, borderRadius: 8, padding: 16, alignItems: 'center', marginTop: 16 },
    saveText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
    loadingText: { color: COLOR.PRIMARY, textAlign: 'center', fontSize: 20, fontWeight: 'bold', marginTop: 20 },
});
