const fs = require('fs');
const file = 'D:/Garix Projects/dental-garix-demo/src/components/views/ReceptionDashboardView.tsx';
let content = fs.readFileSync(file, 'utf8');

const replacement = `                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    WhatsApp Number
                  </label>
                  <input
                    type="tel"
                    placeholder="e.g. 9876543210"
                    value={walkInPhone}
                    onChange={(e) => setWalkInPhone(e.target.value)}
                    className={\`w-full px-3.5 py-2.5 rounded-2xl text-xs outline-none \${
                      isDark 
                        ? 'bg-black/30 border border-white/10 text-white focus:border-cyan-400' 
                        : 'bg-white border border-slate-200 text-slate-900 focus:border-cyan-400'
                    }\`}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                      Date
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowWalkInDatePickerModal(true)}
                      className={\`w-full px-3.5 py-2.5 rounded-2xl text-xs outline-none text-left flex items-center justify-between \${
                        isDark 
                          ? 'bg-black/30 border border-white/10 text-white focus:border-cyan-400' 
                          : 'bg-white border border-slate-200 text-slate-900 focus:border-cyan-400'
                      }\`}
                    >
                      {new Date(walkInDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </button>
                  </div>
                  <div>
                    <ThemedDropdown
                      label="Time Slot"
                      value={walkInTimeSlot}
                      onChange={(val) => setWalkInTimeSlot(val)}
                      options={[
                        { id: '', label: 'Now (Walk-in)' },
                        ...getAvailableTimeSlots(walkInDate, TODAY).map(t => ({ id: t, label: t }))
                      ]}
                      isDark={isDark}
                    />
                  </div>
                </div>

                <ThemedDropdown`;

content = content.replace(/<\/div>\s*<ThemedDropdown\s*label="Primary Concern"/, replacement + '  label="Primary Concern"');

const modalTarget = '{/* Themed Custom Glass Date Picker Modal */}';
const modalReplacement = `        {/* Themed Custom Glass Date Picker Modal for Walk In */}
        <ThemedDatePicker
          isOpen={showWalkInDatePickerModal}
          onClose={() => setShowWalkInDatePickerModal(false)}
          selectedDate={walkInDate}
          onSelectDate={(newDate) => {
            setWalkInDate(newDate)
            setShowWalkInDatePickerModal(false)
          }}
          isDark={isDark}
          title="Select Walk-in Date"
          subtitle="Choose a date for this walk-in appointment"
        />

        {/* Themed Custom Glass Date Picker Modal */}`;

content = content.replace(modalTarget, modalReplacement);

fs.writeFileSync(file, content, 'utf8');
console.log('Replaced via JS script');
